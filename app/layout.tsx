import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

const description =
  "Research, policy and funding news for Nepal and beyond, collected daily and sorted by HERD International's themes. Available in English and Nepali.";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: { default: "HERD Brief", template: "%s | HERD Brief" },
  description,
  openGraph: { title: "HERD Brief", description, siteName: "HERD International", type: "website" },
  twitter: { card: "summary_large_image", title: "HERD Brief", description },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700&family=Noto+Sans+Devanagari:wght@400;600&display=swap"
        />
      </head>
      <body>
        <header className="site-header">
          <div className="wrap bar">
            <a href="https://herdint.com/" className="logo" aria-label="HERD International home">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="https://herdint.com/wp-content/uploads/2021/05/logo.svg" alt="HERD International" height={44} />
            </a>
            <span className="product">HERD Brief</span>
            <nav className="toplinks" aria-label="HERD International">
              <Link href="/guide">How to use</Link>
              <a href="https://herdint.com/resources/">Resources</a>
              <a href="https://herdint.com/">herdint.com</a>
            </nav>
          </div>
        </header>
        <main>{children}</main>
        <footer className="site-footer">
          <div className="wrap">
            <p className="tagline">Generating Evidence, Improving Lives</p>
            <p>
              HERD Brief collects headlines and links from public sources and sorts them by theme. Each story
              belongs to its original publisher, so please check the source before relying on it.
            </p>
            <p>
              <Link href="/guide">How to use this portal</Link>
              {process.env.NEXT_PUBLIC_FEEDBACK_EMAIL ? (
                <>
                  {" "}
                  or send feedback to{" "}
                  <a href={`mailto:${process.env.NEXT_PUBLIC_FEEDBACK_EMAIL}`}>{process.env.NEXT_PUBLIC_FEEDBACK_EMAIL}</a>
                </>
              ) : null}
            </p>
            <p>© {new Date().getFullYear()} HERD International</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
