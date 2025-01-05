"use client";

import clsx from "clsx";
import Link from "next/link";
import { usePathname } from "next/navigation";

const PAGES = [
  { label: "일정표", href: "/" },
  { label: "기본 정보", href: "/default-info" },
  { label: "상품 관리", href: "/product" },
  { label: "주문 관리", href: "/order" },
  { label: "주문 시트 생성", href: "/order/create" },
] as const;

export const Sidebar = () => {
  const pathname = usePathname();

  if (pathname === "/login") return null;

  return (
    <div className="flex flex-col min-w-64 min-h-screen border-r-1">
      <h1 className="font-bold p-4">STANDUP TOKYO</h1>

      <ul className="flex flex-col">
        {PAGES.map(({ label, href }) => (
          <Link
            key={href}
            href={href}
            className={clsx("px-4 py-3 hover:bg-blue-100", {
              "text-blue-500 bg-blue-100": pathname === href || (pathname.startsWith(href) && href !== "/"),
            })}
          >
            {label}
          </Link>
        ))}
      </ul>
    </div>
  );
};
