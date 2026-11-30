#!/usr/bin/env node
// Reset (or create) an admin login for the LUMZAE admin panel.
//
//   npm run admin:login
//
// Asks for an email and a new password (typed hidden, shown as *), then:
//  - if the account exists: sets the new password and makes it an admin
//  - if it doesn't: creates it as an admin
// Mistakes are explained and asked again. Uses DATABASE_URL from .env.

import fs from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

// --- load .env (without overriding variables already set) ---
const envPath = path.resolve(process.cwd(), ".env");
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/i);
    if (!match || line.trim().startsWith("#")) continue;
    const [, key, raw] = match;
    if (process.env[key] === undefined) process.env[key] = raw.trim().replace(/^(['"])(.*)\1$/, "$2");
  }
}
if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is not set. Run this from the project folder that has your .env file.");
  process.exit(1);
}

// --- input: one shared reader for normal lines, raw mode for hidden passwords ---
const stdin = process.stdin;
stdin.setEncoding("utf8");
let buffer = "";
const waiting = [];
stdin.on("data", (chunk) => {
  if (stdin.isTTY && stdin.isRaw) return; // handled by readHidden
  buffer += chunk;
  let index;
  while ((index = buffer.search(/\r?\n/)) !== -1 && waiting.length) {
    const line = buffer.slice(0, index);
    buffer = buffer.slice(index + (buffer[index] === "\r" ? 2 : 1));
    waiting.shift()(line.trim());
  }
});

function readOneLine() {
  return new Promise((resolve) => {
    waiting.push(resolve);
    stdin.emit("data", ""); // flush anything already buffered
  });
}

// Ignores empty lines — Windows can send a stray Enter right after the hidden password prompt.
async function readLine(question) {
  process.stdout.write(question);
  let answer = "";
  while (!answer) answer = await readOneLine();
  return answer;
}

function readHidden(question) {
  if (!stdin.isTTY) return readLine(question); // piped input: nothing to hide
  process.stdout.write(question);
  return new Promise((resolve) => {
    let value = "";
    stdin.setRawMode(true);
    const onData = (chunk) => {
      for (const char of chunk) {
        if (char === "\r" || char === "\n") {
          stdin.setRawMode(false);
          stdin.removeListener("data", onData);
          process.stdout.write("\n");
          resolve(value);
          return;
        }
        if (char === "\u0003") { process.stdout.write("\nCancelled.\n"); process.exit(1); } // Ctrl+C
        if (char === "\u0008" || char === "\u007f") { // Backspace
          if (value.length) { value = value.slice(0, -1); process.stdout.write("\b \b"); }
          continue;
        }
        if (char >= " ") { value += char; process.stdout.write("*"); }
      }
    };
    stdin.on("data", onData);
  });
}

const STRONG = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,128}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_RULES = "8+ characters with an UPPERCASE letter, a lowercase letter, a number and a symbol from @ $ ! % * ? &";

const prisma = new PrismaClient();

async function main() {
  const dbHost = new URL(process.env.DATABASE_URL).hostname;
  console.log(`\nLUMZAE admin login — database: ${dbHost}\n`);

  const admins = await prisma.user.findMany({ where: { role: "admin" }, select: { email: true } });
  console.log(admins.length ? `Current admin accounts:\n${admins.map((a) => `  - ${a.email}`).join("\n")}\n` : "There are no admin accounts yet.\n");

  let email = "";
  while (true) {
    email = (await readLine("Admin email (existing or new): ")).toLowerCase();
    if (EMAIL.test(email)) break;
    console.log("  That doesn't look like an email address. Try again.\n");
  }

  console.log(`\nPassword rules: ${PASSWORD_RULES}.`);
  console.log("Your typing shows as * — that's normal.\n");
  let password = "";
  while (true) {
    password = await readHidden("New password: ");
    if (!STRONG.test(password)) { console.log(`  Not strong enough. Needs ${PASSWORD_RULES}.\n`); continue; }
    const confirm = await readHidden("Repeat new password: ");
    if (confirm === password) break;
    console.log("  The two passwords don't match. Let's try again.\n");
  }

  const existing = await prisma.user.findFirst({ where: { email } });
  const action = existing ? `set a new password for ${email} and make it an admin` : `create a new admin account ${email}`;
  const ok = (await readLine(`\nThis will ${action}. Type yes and press Enter: `)).toLowerCase();
  if (ok !== "yes" && ok !== "y") { console.log("Cancelled — nothing was changed."); return; }

  const hashed = await bcrypt.hash(password, 12);
  if (existing) {
    await prisma.user.update({ where: { id: existing.id }, data: { password: hashed, role: "admin" } });
  } else {
    await prisma.user.create({ data: { email, password: hashed, role: "admin" } });
  }
  const saved = await prisma.user.findFirst({ where: { email }, select: { role: true } });
  console.log(saved?.role === "admin"
    ? `\nDone! ${email} is an admin. Sign in at /login, then open /admin.\n`
    : "\nSomething went wrong — the account was not saved as admin.\n");
}

main()
  .catch((error) => { console.error(`\nNot changed: ${error.message}\n`); process.exitCode = 1; })
  .finally(async () => { await prisma.$disconnect(); stdin.pause(); });
