import type { Metadata } from "next";
import { Source_Sans_3, Syne } from "next/font/google";
import Script from "next/script";
import { DISCLAIMER } from "@/lib/copy";
import { publicBrand } from "@/lib/settings";
import "./globals.css";

const sans = Source_Sans_3({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-source",
  display: "swap",
});

const display = Syne({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-syne",
  display: "swap",
});

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  let company = "Return Day";
  try {
    const brand = await publicBrand();
    company = brand.companyName;
  } catch {
    company = "Return Day";
  }
  return {
    metadataBase: new URL(process.env.APP_URL || "http://localhost:3000"),
    title: { default: `${company} · Clearance dates`, template: `%s · ${company}` },
    description: DISCLAIMER,
    applicationName: company,
    openGraph: { type: "website", siteName: company, title: company, description: DISCLAIMER },
    twitter: { card: "summary", title: company, description: DISCLAIMER },
  };
}

const themeBoot = `(function(){try{var k="returnday-theme";var t=localStorage.getItem(k);if(t!=="light"&&t!=="dark"){t=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";}document.documentElement.setAttribute("data-theme",t);}catch(e){}})();`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${sans.variable} ${display.variable}`} data-theme="light" suppressHydrationWarning>
      <body>
        <Script id="theme-boot" strategy="beforeInteractive">
          {themeBoot}
        </Script>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
