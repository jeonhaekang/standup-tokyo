import { Wrapper } from "@/components/wrapper";
import { Spinner } from "@nextui-org/react";
import { Suspense } from "react";
import { Content } from "./content";

export default function Product() {
  return (
    <Wrapper title="상품 관리">
      <Suspense
        fallback={
          <div className="flex justify-center p-4">
            <Spinner label="now loading..." />
          </div>
        }
      >
        <Content />
      </Suspense>
    </Wrapper>
  );
}
