import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "XiangxingNav - 书签导航",
  description: "一个简洁、实用的书签导航网站，帮助您快速访问常用网站和工具。",
  keywords: ["书签导航", "导航网站", "网址导航", "工具导航", "XiangxingNav"],
  authors: [{ name: "XiangxingNav Team" }],
  openGraph: {
    title: "XiangxingNav - 书签导航",
    description: "一个简洁、实用的书签导航网站，帮助您快速访问常用网站和工具。",
    url: "https://xiangxingnav.com",
    siteName: "XiangxingNav",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "XiangxingNav - 书签导航",
    description: "一个简洁、实用的书签导航网站，帮助您快速访问常用网站和工具。",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <head>
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        {children}
      </body>
    </html>
  );
}
