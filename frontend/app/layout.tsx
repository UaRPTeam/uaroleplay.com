import type { Metadata } from "next";
import "./globals.css";
import "./story.css";
import "./story-motion.css";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { publicPageMetadata } from "../lib/site-metadata";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://uaroleplay.com"),
  ...publicPageMetadata({
    path: "/",
    title: "UaRP — текстові рольові ігри українською",
  }),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="uk">
      <body className="antialiased">
        <a className="skip-link" href="#main-content">До основного вмісту</a>
        <Header />
        <main className="site-shell site-main" id="main-content" tabIndex={-1}>
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
