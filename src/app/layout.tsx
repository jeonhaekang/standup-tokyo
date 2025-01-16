import { getConstants } from "@/apis/constants";
import { Providers } from "@/components/Providers";
import { Sidebar } from "@/components/Sidebar";
import clsx from "clsx";
import type { Metadata } from "next";
import { Noto_Sans_JP } from "next/font/google";
import "./globals.css";

const NotoSansJP = Noto_Sans_JP({
  weight: ["400", "500", "700"],
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "스탠드업 도쿄",
  icons: {
    icon: "/favicon.png",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const constants = await getConstants();

  return (
    <html lang="en" suppressHydrationWarning>
      <body className={clsx([NotoSansJP.className])}>
        <Providers constants={constants}>
          {/* <div className="flex min-w-[1100px]"> */}
          <Sidebar />
          <main className="w-full max-h-screen overflow-scroll scrollbar-hide">{children}</main>
          {/* </div> */}
        </Providers>
      </body>
    </html>
  );
}
