import type { Metadata } from "next";
import { CartModule } from "@/components/modules/cart";

export const metadata: Metadata = { title: "Cart | LUMZAE" };

const CartPage = () => <main className="bg-white text-charcoal"><CartModule /></main>;

export default CartPage;
