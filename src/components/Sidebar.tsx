"use client";

import clsx from "clsx";
import Link from "next/link";
import { usePathname } from "next/navigation";

const PAGES = [
  { label: "일정표", href: "/" },
  { label: "기본 정보", href: "/default-info" },
  { label: "상품 관리", href: "/product" },
  { label: "주문 시트", href: "/order" },
  { label: "주문 관리", href: "/order/create" },
] as const;

export const Sidebar = () => {
  const pathname = usePathname();

  if (pathname === "/login") return null;

  return (
    <div className="sticky top-0 z-[9999] bg-white flex justify-between items-center border-b-1 p-4">
      <h1 className="font-bold">STANDUP TOKYO</h1>

      <div className="flex gap-4 text-sm">
        {PAGES.map(({ label, href }) => (
          <Link key={href} href={href} className={clsx("hover:text-blue-500")}>
            {label}
          </Link>
        ))}
      </div>
    </div>
  );
};
