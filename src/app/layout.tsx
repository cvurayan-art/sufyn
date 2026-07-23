import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Sufyan Rent A Car — Premium Car Rental in Pakistan",
  description:
    "Rent premium cars at affordable prices. Browse our fleet of Sedan, SUV, Hatchback, and Luxury vehicles. Book online in minutes and confirm via WhatsApp.",
  keywords: "car rental Pakistan, rent a car, Sufyan rent a car, cheap car rental",
  openGraph: {
    title: "Sufyan Rent A Car",
    description: "Premium car rental service in Pakistan. Book online now!",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>{children}</body>
    </html>
  );
}
