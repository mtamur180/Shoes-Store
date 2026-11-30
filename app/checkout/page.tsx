"use client";
import { shippingFor } from "@/lib/store-config";
import Link from "next/link";
import { useProductStore } from "../_zustand/store";
import Image from "next/image";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";

const CheckoutPage = () => {
  const [checkoutForm, setCheckoutForm] = useState({
    name: "",
    lastname: "",
    phone: "",
    email: "",
    company: "",
    adress: "",
    apartment: "",
    city: "",
    country: "",
    postalCode: "",
    orderNotice: "",
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { products, total, clearCart } = useProductStore();
  const router = useRouter();

  // Per-field validation (rules match the server). Errors show under each field, not as pop-ups.
  type FieldErrors = Partial<Record<keyof typeof checkoutForm, string>>;
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [submitAttempted, setSubmitAttempted] = useState(false);

  const validateForm = (form: typeof checkoutForm): FieldErrors => {
    const errors: FieldErrors = {};
    const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
    const email = form.email.trim();
    if (!email) errors.email = "Enter an email";
    else if (!emailRegex.test(email)) errors.email = "Enter a valid email";

    const phoneDigits = form.phone.replace(/[^0-9]/g, "");
    if (!form.phone.trim()) errors.phone = "Enter a phone number";
    else if (phoneDigits.length < 10) errors.phone = "Enter a valid phone number (at least 10 digits)";

    if (form.country.trim().length < 2) errors.country = "Enter a country / region";

    if (!form.name.trim()) errors.name = "Enter a first name";
    else if (form.name.trim().length < 2) errors.name = "First name must be at least 2 characters";

    if (!form.lastname.trim()) errors.lastname = "Enter a last name";
    else if (form.lastname.trim().length < 2) errors.lastname = "Last name must be at least 2 characters";

    if (!form.adress.trim()) errors.adress = "Enter an address";
    else if (form.adress.trim().length < 5) errors.adress = "Enter your full street address";

    if (form.city.trim().length < 2) errors.city = "Enter a city";

    if (!form.postalCode.trim()) errors.postalCode = "Enter a ZIP / postal code";
    else if (form.postalCode.trim().length < 3) errors.postalCode = "Enter a valid ZIP / postal code";
    return errors;
  };

  // Field order on the page, used to jump to the first field that needs attention
  const FIELD_ORDER: (keyof typeof checkoutForm)[] = ["email", "phone", "country", "name", "lastname", "company", "adress", "apartment", "city", "postalCode"];
  const focusFirstError = (errors: FieldErrors) => {
    const first = FIELD_ORDER.find((key) => errors[key]);
    if (!first) return;
    const input = document.querySelector<HTMLInputElement>(`input[name="${first}"]`);
    input?.scrollIntoView({ behavior: "smooth", block: "center" });
    input?.focus({ preventScroll: true });
  };

  // Server validation errors -> the matching field (the server calls the street field "address")
  const applyServerFieldErrors = (details: { field?: string; message?: string }[]) => {
    const errors: FieldErrors = {};
    const unmatched: string[] = [];
    for (const detail of details) {
      const key = (detail.field === "address" ? "adress" : detail.field) as keyof typeof checkoutForm;
      if (key && key in checkoutForm) errors[key] = detail.message || "Please check this field";
      else if (detail.message) unmatched.push(detail.message);
    }
    setFieldErrors(errors);
    setSubmitAttempted(true);
    focusFirstError(errors);
    if (unmatched.length) toast.error(unmatched.join(". "));
  };

  const makePurchase = async () => {
    // Client-side validation first — errors appear under the fields
    const errors = validateForm(checkoutForm);
    setFieldErrors(errors);
    setSubmitAttempted(true);
    if (Object.keys(errors).length > 0) {
      focusFirstError(errors);
      return;
    }

    if (products.length === 0) {
      toast.error("Your cart is empty");
      return;
    }

    if (total <= 0) {
      toast.error("Invalid order total");
      return;
    }

    setIsSubmitting(true);
    try {
      // The server works out prices, shipping and stock — the browser only sends what was chosen.
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: checkoutForm,
          items: products.map((line) => ({ productId: line.productId ?? line.id, sizeId: line.sizeId ?? null, quantity: line.amount })),
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        if (Array.isArray(data.details) && data.details.length) applyServerFieldErrors(data.details);
        else toast.error(data.error || "We couldn't place your order. Please try again.");
        return;
      }
      clearCart();
      router.push(`/order/${data.orderNumber}?t=${data.accessToken}&new=1`);
    } catch (error) {
      console.error("Order failed:", error);
      toast.error("Network error — please check your connection and try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Redirect to the cart when it's empty — but only after the saved cart has loaded,
  // otherwise a page refresh sees the initial empty state and always redirects.
  useEffect(() => {
    const redirectIfEmpty = () => {
      if (useProductStore.getState().products.length === 0) {
        toast.error("You don't have items in your cart");
        router.push("/cart");
      }
    };
    if (useProductStore.persist.hasHydrated()) {
      redirectIfEmpty();
      return;
    }
    return useProductStore.persist.onFinishHydration(redirectIfEmpty);
  }, [router]);

  type FormKey = keyof typeof checkoutForm;
  const updateField = (key: FormKey, value: string) => {
    const next = { ...checkoutForm, [key]: value };
    setCheckoutForm(next);
    // After the first submit, re-check while typing so errors clear as soon as they're fixed
    if (submitAttempted) setFieldErrors(validateForm(next));
  };

  const field = (key: FormKey, label: string, options: { type?: string; autoComplete?: string; optional?: boolean; className?: string } = {}) => {
    const error = fieldErrors[key];
    return (
      <div className={options.className ?? ""}>
        <label className="block">
          <span className="mb-1.5 block text-[13px] text-warmgrey">{label}{options.optional && <span className="text-warmgrey"> (optional)</span>}</span>
          <input
            type={options.type ?? "text"}
            name={key}
            autoComplete={options.autoComplete}
            required={!options.optional}
            value={checkoutForm[key]}
            disabled={isSubmitting}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${key}-error` : undefined}
            onChange={(e) => updateField(key, e.target.value)}
            className={`block h-12 w-full rounded-md border bg-white px-3.5 text-[15px] text-charcoal outline-none transition placeholder:text-warmgrey/70 disabled:cursor-not-allowed disabled:bg-ivory ${error ? "border-red-600 ring-1 ring-red-600/30 focus:border-red-600 focus:ring-red-600" : "border-sand focus:border-charcoal focus:ring-1 focus:ring-charcoal"}`}
          />
        </label>
        {error && <p id={`${key}-error`} className="mt-1.5 flex items-center gap-1.5 text-[13px] text-red-700">
          <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 1a7 7 0 100 14A7 7 0 008 1zm-.75 3.5h1.5v5h-1.5v-5zm0 6.25h1.5v1.5h-1.5v-1.5z" /></svg>
          {error}
        </p>}
      </div>
    );
  };

  const money = (value: number) => `$${value.toLocaleString("en-US", { minimumFractionDigits: value % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;
  const imageSrc = (path?: string) => (!path ? "/product_placeholder.jpg" : /^https?:\/\//.test(path) || path.startsWith("/") ? path : `/${path}`);
  const shipping = shippingFor(total);
  const grandTotal = total + shipping;

  return (
    <main className="bg-white text-charcoal lg:bg-[linear-gradient(to_right,#fff_55%,#f7f5f0_55%)]">
      <div className="mx-auto grid max-w-[1180px] lg:grid-cols-[55%_45%]">
        {/* Order summary (shown first on mobile) */}
        <section aria-labelledby="summary-heading" className="border-b border-sand bg-ivory px-5 py-8 sm:px-8 lg:order-2 lg:border-b-0 lg:border-l lg:px-10 lg:py-14">
          <div className="lg:sticky lg:top-28">
            <h2 id="summary-heading" className="font-editorial text-[26px] font-light">Order summary</h2>
            <ul role="list" className="mt-6 space-y-5">
              {products.map((product) => (
                <li key={product.id} className="flex items-center gap-4">
                  <div className="relative h-16 w-16 shrink-0 rounded-md border border-sand bg-white">
                    <Image src={imageSrc(product.image)} alt={product.title} fill sizes="64px" className="rounded-md object-cover" />
                    <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-warmgrey px-1.5 text-[11px] text-white">{product.amount}</span>
                  </div>
                  <p className="flex-1 text-[15px]">{product.title}</p>
                  <p className="text-[15px]">{money(product.price * product.amount)}</p>
                </li>
              ))}
            </ul>
            <dl className="mt-7 space-y-3 border-t border-sand pt-6 text-[15px]">
              <div className="flex justify-between"><dt className="text-warmgrey">Subtotal</dt><dd>{money(total)}</dd></div>
              <div className="flex justify-between"><dt className="text-warmgrey">Shipping</dt><dd>{shipping ? money(shipping) : "Free"}</dd></div>
              <div className="flex items-baseline justify-between border-t border-sand pt-4"><dt className="text-[17px]">Total</dt><dd className="text-[22px] font-medium"><span className="mr-2 text-[12px] font-normal text-warmgrey">USD</span>{money(grandTotal)}</dd></div>
            </dl>
          </div>
        </section>

        {/* Checkout form */}
        <form
          className="px-5 py-10 sm:px-8 lg:order-1 lg:py-14 lg:pr-14"
          onSubmit={(e) => { e.preventDefault(); makePurchase(); }}
          noValidate
        >
          <nav aria-label="Checkout steps" className="text-[11px] uppercase tracking-[.14em] text-warmgrey">
            <Link href="/cart" className="hover:text-espresso">Cart</Link><span className="mx-2">›</span>
            <span className="text-charcoal">Information</span><span className="mx-2">›</span>
            <span>Confirmation</span>
          </nav>
          <h1 className="font-editorial mt-5 text-[40px] font-light leading-tight">Checkout</h1>

          <fieldset className="mt-10" disabled={isSubmitting}>
            <legend className="text-[12px] font-medium uppercase tracking-[.12em]">Contact</legend>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {field("email", "Email", { type: "email", autoComplete: "email", className: "sm:col-span-2" })}
              {field("phone", "Phone", { type: "tel", autoComplete: "tel", className: "sm:col-span-2" })}
            </div>
          </fieldset>

          <fieldset className="mt-10" disabled={isSubmitting}>
            <legend className="text-[12px] font-medium uppercase tracking-[.12em]">Delivery</legend>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {field("country", "Country / Region", { autoComplete: "country-name", className: "sm:col-span-2" })}
              {field("name", "First name", { autoComplete: "given-name" })}
              {field("lastname", "Last name", { autoComplete: "family-name" })}
              {field("company", "Company", { autoComplete: "organization", optional: true, className: "sm:col-span-2" })}
              {field("adress", "Address", { autoComplete: "address-line1", className: "sm:col-span-2" })}
              {field("apartment", "Apartment, suite, etc.", { autoComplete: "address-line2", optional: true, className: "sm:col-span-2" })}
              {field("city", "City", { autoComplete: "address-level2" })}
              {field("postalCode", "Postal code", { autoComplete: "postal-code" })}
            </div>
          </fieldset>

          <fieldset className="mt-10" disabled={isSubmitting}>
            <legend className="text-[12px] font-medium uppercase tracking-[.12em]">Order note</legend>
            <label className="mt-4 block">
              <span className="sr-only">Order note</span>
              <textarea
                name="orderNotice"
                rows={3}
                maxLength={500}
                placeholder="Anything we should know? (optional)"
                value={checkoutForm.orderNotice}
                onChange={(e) => setCheckoutForm({ ...checkoutForm, orderNotice: e.target.value })}
                className="block w-full rounded-md border border-sand px-3.5 py-3 text-[15px] outline-none transition placeholder:text-warmgrey/70 focus:border-charcoal focus:ring-1 focus:ring-charcoal disabled:bg-ivory"
              />
            </label>
          </fieldset>

          <section className="mt-10">
            <h2 className="text-[12px] font-medium uppercase tracking-[.12em]">Payment</h2>
            <label className="mt-4 flex cursor-pointer items-start gap-4 rounded-md border border-charcoal bg-white p-5">
              <input type="radio" name="paymentMethod" value="cod" checked readOnly className="mt-1 h-4 w-4 accent-espresso" />
              <span>
                <span className="block text-[15px] font-medium text-charcoal">Cash on Delivery</span>
                <span className="mt-1 block text-[14px] leading-relaxed text-warmgrey">Pay in cash when your order arrives. Please have the exact amount ready: {money(grandTotal)}.</span>
              </span>
            </label>
          </section>

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-10 w-full rounded-md bg-espresso py-4 text-[12px] font-medium uppercase tracking-[.12em] text-white transition hover:bg-ink disabled:cursor-not-allowed disabled:bg-warmgrey/40"
          >
            {isSubmitting ? "Placing order…" : `Place order · ${money(grandTotal)}`}
          </button>
          <Link href="/cart" className="mt-6 inline-block text-[13px] text-warmgrey underline underline-offset-4 hover:text-espresso">‹ Return to cart</Link>
        </form>
      </div>
    </main>
  );
};

export default CheckoutPage;
