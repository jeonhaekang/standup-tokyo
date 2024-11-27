import { Wrapper } from "@/components/Wrapper";

export default function ProductDetailLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <Wrapper title="상품 상세">{children}</Wrapper>;
}
