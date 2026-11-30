import type { Metadata } from "next";
import { Cormorant_Garamond, Instrument_Sans } from "next/font/google";
import "./globals.css";
import { getServerSession } from "next-auth/next";
import 'svgmap/dist/svgMap.min.css';
import SessionProvider from "@/utils/SessionProvider";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Providers from "@/Providers";
import SessionTimeoutWrapper from "@/components/SessionTimeoutWrapper";

// LUMZAE brand fonts: Cormorant Garamond (headings, product names) + Instrument Sans (body, labels, buttons)
const cormorant = Cormorant_Garamond({ subsets: ["latin"], weight: ["400"], style: ["normal", "italic"], variable: "--font-cormorant", display: "swap" });
const instrumentSans = Instrument_Sans({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-instrument-sans", display: "swap" });

export const metadata: Metadata = {
  title: "LUMZAE — Premium boots & leather, honestly priced",
  description: "Premium boots and leather goods in exceptional quality at a fair price.",
  applicationName: "LUMZAE",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getServerSession();
  return (
    <html lang="en" data-theme="light">
      <body className={`${cormorant.variable} ${instrumentSans.variable} font-sans`}>
        <SessionProvider session={session}>
          <SessionTimeoutWrapper />
          <Header />
          <Providers>
            {children}
          </Providers>
          <Footer />
        </SessionProvider>
      </body>
    </html>
  );
}
