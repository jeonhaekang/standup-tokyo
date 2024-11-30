"use client";

import { getProduct, updateProduct } from "@/apis/product";
import { Button, Tab, Tabs } from "@nextui-org/react";
import { useMutation } from "@tanstack/react-query";
import { createContext, useContext } from "react";
import { useForm, UseFormReturn } from "react-hook-form";
import { BiSolidSave } from "react-icons/bi";
import { toast } from "react-toastify";
import { DescriptionForm } from "./components/description-form";
import { NaverForm } from "./components/naver-form";
import { ThumbnailForm } from "./components/thumbnail-form";
import { TitleForm } from "./components/title-form";

type Product = Awaited<ReturnType<typeof getProduct>>;

const ProductContext = createContext<{ product: Product; form: UseFormReturn<Product> } | undefined>(undefined);

export const Content = ({ product: _product }: { product: Product }) => {
  const form = useForm<Product>({
    defaultValues: _product,
  });

  const product = form.watch();

  const { mutate: updateProductMutate, isLoading } = useMutation({
    mutationFn: (product: Product) => updateProduct({ id: product.id, product }),
    onSuccess: () => toast("상품을 저장하였습니다.", { type: "success" }),
    onError: () => toast("상품을 저장하는데 실패하였습니다..", { type: "error" }),
  });

  return (
    <ProductContext.Provider value={{ product, form }}>
      <form
        onSubmit={form.handleSubmit(
          (product) => updateProductMutate(product),
          (errors) => {
            toast(Object.values(errors)[0].message, { type: "warning" });
          }
        )}
      >
        <div className="p-4">
          <Tabs>
            <Tab key="naver" title="네이버">
              <NaverForm />
            </Tab>

            <Tab key="thumbnail" title="이미지">
              <ThumbnailForm />
            </Tab>

            <Tab key="title" title="제목">
              <TitleForm />
            </Tab>

            <Tab key="description" title="설명글">
              <DescriptionForm />
            </Tab>

            <Tab key="options" title="옵션">
              {/* <OptionForm /> */}
            </Tab>
          </Tabs>
        </div>

        <Button
          type="submit"
          className="fixed bottom-12 right-12"
          variant="shadow"
          color="primary"
          isLoading={isLoading}
          endContent={<BiSolidSave size={16} />}
        >
          저장하기
        </Button>
      </form>
    </ProductContext.Provider>
  );
};

export const useProduct = () => {
  const context = useContext(ProductContext);

  if (!context) {
    throw new Error("useUser must be used within a UserProvider");
  }
  return context;
};
