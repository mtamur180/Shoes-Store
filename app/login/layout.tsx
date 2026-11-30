import type { Metadata } from "next";

// Staff sign-in: keep it out of search results
export const metadata: Metadata = {
  title: "Admin sign in | LUMZAE",
  robots: { index: false, follow: false },
};

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return children;
}
