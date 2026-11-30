import { redirect } from "next/navigation";

// Customer accounts (and their notifications) are turned off.
export default function NotificationsPage() {
  redirect("/");
}
