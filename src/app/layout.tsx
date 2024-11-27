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
  title: "standup-tokyo",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={clsx([NotoSansJP.className])}>
        <Providers>
          <div className="flex min-w-[1100px]">
            <Sidebar />
            <main className="p-4 px-6 w-full overflow-y-scroll">{children}</main>
          </div>
        </Providers>
      </body>
    </html>
  );
}
