"use client";

import { getProduct } from "@/apis/product";
import { Button, Tab, Tabs } from "@nextui-org/react";
import { createContext, useContext } from "react";
import { useForm, UseFormReturn } from "react-hook-form";
import { BiSolidSave } from "react-icons/bi";
import { DescriptionForm } from "./components/description-form";
import { ThumbnailForm } from "./components/thumbnail-form";
import { TitleForm } from "./components/title-form";

type Product = Awaited<ReturnType<typeof getProduct>>;

const ProductContext = createContext<{ product: Product; form: UseFormReturn<Product> } | undefined>(undefined);

export const Content = ({ product: _product }: { product: Product }) => {
  const form = useForm<Product>({
    defaultValues: _product,
  });

  const product = form.watch();

  console.log(product);

  return (
    <ProductContext.Provider value={{ product, form }}>
      <form
        onSubmit={form.handleSubmit(() => {
          console.log("a");
        })}
      >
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
              {/* <OptionForm /> */}
            </Tab>
          </Tabs>
        </div>
      </form>

      <Button
        type="submit"
        className="fixed bottom-12 right-12"
        variant="shadow"
        color="primary"
        endContent={<BiSolidSave size={16} />}
      >
        저장하기
      </Button>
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
