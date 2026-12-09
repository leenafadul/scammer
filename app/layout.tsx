import type { Metadata } from "next";
import { Limelight, Oswald, Lora, Cormorant_Garamond } from "next/font/google";
import "./globals.css";

const limelight = Limelight({ weight: "400", subsets: ["latin"], variable:"--font-limelight"});
const oswald = Oswald({ subsets: ["latin"], variable: "--font-oslwald"});
const lora = Lora({ subsets: ["latin"], variable: "--font-lora" });
const cormorant = Cormorant_Garamond({
  weight: "500",
  style: "italic",
  subsets: ["latin"],
  variable: "--font-cormorant",
});

export const metadata: Metadata = {
  title: "SCAMMER",
  description: "Super Cool Amazing MultiMedia Experience Recommender",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${limelight.variable} ${oswald.variable} ${lora.variable} ${cormorant.variable} h-full antialiased`}
      >
      <body className="min-h-full flex flex-col bg-velvet text-cream font-body">{children}</body>
    </html>
  );
}
