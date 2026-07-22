import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Duffle Finance | Proprietary Trading",
  description: "Proprietary trading evaluation platform",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`antialiased bg-bg-base text-text-primary h-screen w-screen overflow-hidden`}>
        {children}
      </body>
    </html>
  );
}
