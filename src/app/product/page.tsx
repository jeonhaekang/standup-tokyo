import { Wrapper } from "@/components/Wrapper";
import { Suspense } from "react";
import { Content } from "./content";

export default function Product() {
  return (
    <Wrapper title="상품 관리">
      <Suspense>
        <Content />
      </Suspense>
    </Wrapper>
  );
}
