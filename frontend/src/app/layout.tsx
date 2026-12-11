import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AURELIA RESIDENCES | Beyond Living. Beyond Luxury.",
  description:
    "Explore Aurelia Residences in Bangalore, India — an architectural twin-tower luxury sanctuary crafted for Olentra Technologies. Interactive 3D building experience.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth antialiased">
      <body className="min-h-screen bg-[#09090B] font-sans text-[#F6F2EA] selection:bg-[#C9A96E]/30 selection:text-[#F6F2EA]">
        {children}
      </body>
    </html>
  );
}
