import Link from "next/link";

/** Shared centered layout for sign-in / create-account pages. */
export default function AuthLayout({ title, subtitle, children, footer }: { title: string; subtitle?: string; children: React.ReactNode; footer?: React.ReactNode }) {
  return <main className="flex min-h-[70vh] items-start justify-center bg-white px-5 py-16 text-charcoal sm:py-24">
    <div className="w-full max-w-[420px]">
      <nav aria-label="Breadcrumb" className="text-center text-[11px] uppercase tracking-[.14em] text-warmgrey">
        <Link href="/" className="hover:text-espresso">Home</Link><span className="mx-2">/</span><span className="text-charcoal">Account</span>
      </nav>
      <h1 className="font-editorial mt-5 text-center text-[40px] font-light leading-tight sm:text-[44px]">{title}</h1>
      {subtitle && <p className="mt-3 text-center text-[15px] text-warmgrey">{subtitle}</p>}
      <div className="mt-10">{children}</div>
      {footer && <div className="mt-8 border-t border-sand pt-8 text-center text-[15px] text-warmgrey">{footer}</div>}
    </div>
  </main>;
}

export const authInputClass = "block h-12 w-full rounded-md border border-sand bg-white px-3.5 text-[15px] text-charcoal outline-none transition placeholder:text-warmgrey/70 focus:border-charcoal focus:ring-1 focus:ring-charcoal";
export const authButtonClass = "w-full rounded-md bg-espresso py-4 text-[12px] font-medium uppercase tracking-[.12em] text-white transition hover:bg-ink disabled:cursor-not-allowed disabled:bg-warmgrey/40";

export function AuthField({ id, label, ...props }: { id: string; label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return <label htmlFor={id} className="block">
    <span className="mb-1.5 block text-[13px] text-warmgrey">{label}</span>
    <input id={id} name={id} className={authInputClass} {...props} />
  </label>;
}

export function AuthError({ message }: { message: string }) {
  if (!message) return null;
  return <p role="alert" className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-[14px] text-red-700">{message}</p>;
}
