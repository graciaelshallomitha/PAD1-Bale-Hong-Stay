import type { Metadata } from "next";
import { Crimson_Pro, Jost } from "next/font/google";
import "./globals.css";

const crimsonPro = Crimson_Pro({
  subsets: ["latin"],
  variable: "--font-crimson-pro",
  style: ["normal", "italic"],
  display: "swap",
});

const jost = Jost({
  subsets: ["latin"],
  variable: "--font-jost",
  style: ["normal", "italic"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Bale Hong Stay",
  description: "Bale Hong Stay",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${crimsonPro.variable} ${jost.variable}`}
    >
      <body>{children}</body>
    </html>
  );
} 