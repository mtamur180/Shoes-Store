import type { Metadata } from "next";
import InfoPage from "@/components/InfoPage";
import TrackOrderForm from "@/components/forms/TrackOrderForm";

export const metadata: Metadata = { title: "Track your order | LUMZAE", description: "Check the status of your LUMZAE order with your order number and email." };

export default function TrackOrderPage() {
  return <InfoPage title="Track your order" intro="Enter your order number (it starts with LZ and is in your confirmation email) and the email you used at checkout.">
    <div className="max-w-md"><TrackOrderForm /></div>
  </InfoPage>;
}
