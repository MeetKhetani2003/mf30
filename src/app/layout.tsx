import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "Mahal Welfare Society | Mission-3F — Full • Face • Facts",
  description:
    "Official Mission-3F Road Safety Portal by Mahal Welfare Society: Nangal (Est. 2011) & Canada (Est. 2021). Full • Face • Facts road safety curriculum, monthly assessments (9th, 18th, 27th), and Traffic Soldier movement.",
  icons: {
    icon: "/images/mahal-welfare-logo.png",
    apple: "/images/mahal-welfare-logo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-brand-soft-white text-brand-charcoal min-h-screen flex flex-col font-sans selection:bg-brand-orange selection:text-white">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
