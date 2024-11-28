"use client";

import { getProduct } from "@/apis/product";
import { Tab, Tabs } from "@nextui-org/react";
import { useQuery } from "@tanstack/react-query";
import { createContext, useContext } from "react";
import { DescriptionForm } from "./components/description-form";
import { OptionForm } from "./components/option-form";
import { ThumbnailForm } from "./components/thumbnail-form";
import { TitleForm } from "./components/title-form";

type Product = Awaited<ReturnType<typeof getProduct>>;

const ProductContext = createContext<{ product: Product } | undefined>(undefined);

export const Content = ({ product: _product }: { product: Product }) => {
  const { data: product } = useQuery({
    queryKey: ["productDetail", _product.id],
    queryFn: () => getProduct(_product.id),
    initialData: _product,
  });

  return (
    <ProductContext.Provider value={{ product }}>
      <div className="p-4">
        <Tabs>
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
            <OptionForm />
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
