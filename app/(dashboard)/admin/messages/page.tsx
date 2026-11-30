import prisma from "@/utils/db";
import MessageActions from "@/components/admin/MessageActions";

export default async function AdminMessagesPage() {
  const messages = await prisma.contactMessage.findMany({ orderBy: [{ handled: "asc" }, { createdAt: "desc" }], take: 200 });
  return <div className="max-w-4xl">
    <h1 className="font-editorial text-[34px] leading-tight">Messages</h1>
    <p className="mt-1 text-[14px] text-warmgrey">Sent from the Contact page. Reply by email, then mark as handled.</p>
    {messages.length === 0 ? <div className="mt-5 rounded-lg border border-dashed border-sand bg-white p-10 text-center text-warmgrey">No messages yet.</div> : <ul className="mt-5 space-y-3">
      {messages.map((m) => <li key={m.id} className={`rounded-lg border bg-white p-5 ${m.handled ? "border-sand opacity-70" : "border-charcoal/40"}`}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="font-medium">{m.subject || "(no subject)"} {!m.handled && <span className="ml-2 rounded-full bg-amber-50 px-2 py-0.5 text-[12px] text-amber-800">New</span>}</p>
            <p className="mt-1 text-[13px] text-warmgrey">{m.name} · <a className="text-cognac underline" href={`mailto:${m.email}?subject=${encodeURIComponent("Re: " + (m.subject || "your message"))}`}>{m.email}</a>{m.phone && ` · ${m.phone}`} · {m.createdAt.toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })}</p>
          </div>
          <MessageActions id={m.id} handled={m.handled} />
        </div>
        <p className="mt-3 whitespace-pre-line text-[14px] leading-relaxed">{m.message}</p>
      </li>)}
    </ul>}
  </div>;
}
