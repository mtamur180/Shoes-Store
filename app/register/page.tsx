import { redirect } from "next/navigation";

// Customer accounts are turned off — shoppers check out as guests.
// Admin accounts are created with `npm run admin:login`.
export default function RegisterPage() {
  redirect("/");
}
