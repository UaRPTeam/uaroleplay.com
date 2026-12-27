import type { Metadata } from "next";
import "./globals.css";
import "./story.css";
import Header from "../components/Header";
import Footer from "../components/Footer";

export const metadata: Metadata = {
  title: "UaRP — текстові рольові ігри українською",
  description: "Дізнайся, як грати в текстові рольові, і знайди співгравців у спільноті UaRP.",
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
