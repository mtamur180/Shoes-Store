import type { Metadata } from "next";
import { requireAdmin } from "@/utils/adminAuth";
import AdminShell from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin | LUMZAE", robots: { index: false, follow: false } };

export default async function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  // Every admin page requires a signed-in admin (checked on the server)
  const session = await requireAdmin();
  return <AdminShell email={session.user?.email}>{children}</AdminShell>;
}
