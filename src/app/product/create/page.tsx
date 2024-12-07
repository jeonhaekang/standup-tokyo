import { ProductForm } from "@/components/product-form";
import { Wrapper } from "@/components/Wrapper";
import { Spinner } from "@nextui-org/react";
import { Suspense } from "react";

export default function ProductCreate() {
  return (
    <Wrapper title="상품 등록">
      <Suspense
        fallback={
          <div className="flex justify-center p-4">
            <Spinner label="now loading..." />
          </div>
        }
      >
        <ProductForm />
      </Suspense>
    </Wrapper>
  );
}
