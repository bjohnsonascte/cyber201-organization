import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "./providers";

export const metadata: Metadata = {
  title: "Instructor Dashboard",
  description: "Lesson planning and classroom management tool",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased" style={{ fontFamily: 'var(--main-font, "Roboto", sans-serif)' }}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}

