"use client";

import {
  Link,
  Navbar,
  NavbarBrand,
  NavbarContent,
  NavbarMenu,
  NavbarMenuItem,
  NavbarMenuToggle,
} from "@nextui-org/react";
import { usePathname } from "next/navigation";
import { useState } from "react";

const PAGES = [
  { label: "일정표", href: "/" },
  { label: "기본 정보", href: "/default-info" },
  { label: "상품 관리", href: "/product" },
  { label: "주문 시트", href: "/order" },
  { label: "주문 관리", href: "/order/create" },
  { label: "송장 관리", href: "/tracking-number" },
] as const;

export const Sidebar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const pathname = usePathname();

  if (pathname === "/login") return null;

  return (
    <Navbar onMenuOpenChange={setIsMenuOpen} maxWidth="full">
      <NavbarContent>
        <NavbarMenuToggle aria-label={isMenuOpen ? "close menu" : "open menu"} />

        <NavbarBrand>
          <h1 className="font-bold">STANDUP TOKYO</h1>
        </NavbarBrand>
      </NavbarContent>

      <NavbarMenu>
        {PAGES.map(({ label, href }) => (
          <NavbarMenuItem key={href}>
            <Link href={href} color="foreground">
              {label}
            </Link>
          </NavbarMenuItem>
        ))}
      </NavbarMenu>
    </Navbar>
  );
};
