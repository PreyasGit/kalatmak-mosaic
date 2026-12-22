import type { Metadata } from "next";
import "./globals.css";
import { GalleryTransitions } from "./components/gallery-transitions";

export const metadata: Metadata = {
  title: "કલાત્મક Mosaic | Art Gallery",
  description: "Art, colors, and stories by Preyas Mistry.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    // Browser extensions can inject attributes on <html> before hydration.
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased">
        <GalleryTransitions>{children}</GalleryTransitions>
      </body>
    </html>
  );
}
