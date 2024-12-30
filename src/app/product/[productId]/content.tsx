"use client";

import { getProduct } from "@/apis/product";
import { Tab, Tabs } from "@nextui-org/react";
import { createContext, useContext } from "react";
import { useForm, UseFormReturn } from "react-hook-form";
import { DefaultForm } from "./components/default-form";
import { DescriptionForm } from "./components/description-form";
import { NaverForm } from "./components/naver-form";
import { ThumbnailForm } from "./components/thumbnail-form";
import { TitleForm } from "./components/title-form";

type Product = Awaited<ReturnType<typeof getProduct>>;

const ProductContext = createContext<
  | {
      product: Product;
      form: UseFormReturn<Product>;
      getErrorProps: (keys: keyof Product) => { isInvalid: boolean; errorMessage: string | undefined } | undefined;
    }
  | undefined
>(undefined);

export const Content = ({ product: _product }: { product?: Product }) => {
  const form = useForm<Product>({
    defaultValues: _product,
  });

  const product = form.watch();

  const getErrorProps = (key: keyof Product) => {
    const error = form.formState.errors[key];

    if (error) {
      return {
        isInvalid: !!error,
        errorMessage: error.message,
      };
    }
  };

  return (
    <ProductContext.Provider value={{ product, form, getErrorProps }}>
      <div className="p-4">
        <Tabs>
          <Tab key="default" title="기본 정보">
            <DefaultForm />
          </Tab>

          <Tab key="title" title="제목">
            <TitleForm />
          </Tab>

          <Tab key="description" title="설명글">
            <DescriptionForm />
          </Tab>

          <Tab key="thumbnail" title="이미지">
            <ThumbnailForm />
          </Tab>

          <Tab key="naver" title="네이버">
            <NaverForm />
          </Tab>
        </Tabs>
      </div>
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
