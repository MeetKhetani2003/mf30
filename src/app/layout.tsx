import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const SITE_URL = process.env.NEXT_PUBLIC_APP_URL || "https://mission3f.org";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Mission-3F (Full • Face • Facts) | Mahal Welfare Society Road Safety Portal",
    template: "%s | Mission-3F • Mahal Welfare Society",
  },
  description:
    "Official Mission-3F Road Safety Portal by Mahal Welfare Society (Nangal Est. 2011 & Canada Est. 2021). Register for monthly road safety exams on the 9th, 18th & 27th at 5:00 PM IST, win free ISI-certified helmets, or join as a Traffic Soldier.",
  keywords: [
    "Mission 3F",
    "Mission-3F",
    "Full Face Facts",
    "Mahal Welfare Society",
    "Mahal Welfare Services Nangal",
    "Road Safety Exam India",
    "Free ISI Helmet Quiz",
    "Traffic Soldier Volunteer",
    "Two Wheeler Helmet Safety",
    "IS 4151 Full Face Helmet",
  ],
  authors: [{ name: "Mahal Welfare Society" }],
  creator: "Mahal Welfare Society",
  publisher: "Mahal Welfare Society",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: SITE_URL,
    siteName: "Mission-3F • Mahal Welfare Society",
    title: "Mission-3F (Full • Face • Facts) | Road Safety Exam & Traffic Soldiers",
    description:
      "Join Mahal Welfare Society's monthly Road Safety Digital Examination (9th, 18th & 27th at 5:00 PM IST). Top 10 batch winners receive free ISI-certified full-face helmets.",
    images: [
      {
        url: "/images/mission-3f-global-launch.jpg",
        width: 1200,
        height: 630,
        alt: "Mission-3F Global Road Safety Drive by Mahal Welfare Society",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Mission-3F (Full • Face • Facts) | Mahal Welfare Society",
    description:
      "Monthly Road Safety Digital Exam on 9th, 18th & 27th at 5:00 PM IST. Top 10 winners earn free ISI helmets.",
    images: ["/images/mission-3f-global-launch.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
      "max-video-preview": -1,
    },
  },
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
  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "NGO",
    name: "Mahal Welfare Society — Mission-3F",
    alternateName: ["Mission 3F", "Mahal Welfare Services"],
    url: SITE_URL,
    logo: `${SITE_URL}/images/mahal-welfare-logo.png`,
    foundingDate: "2011",
    description:
      "Mission-3F (Full • Face • Facts) unites Mahal Welfare Services, Nangal (est. 2011) and Mahal Welfare Society, Canada (est. 2021) to promote road safety, full-face ISI helmet adoption, environmental care, and youth community leadership.",
    areaServed: ["India", "Canada"],
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "community support",
      email: "contact@mahalwelfare.org",
      availableLanguage: ["English", "Hindi", "Punjabi"],
    },
  };

  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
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
