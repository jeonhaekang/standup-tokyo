"use client";

import { getProduct } from "@/apis/product";
import { Image, Tab, Tabs } from "@nextui-org/react";

export const Content = ({ product }: { product: Awaited<ReturnType<typeof getProduct>> }) => {
  const { images } = product;
  return (
    <div className="p-4">
      <Tabs>
        <Tab key="thumbnail" title="이미지">
          <div className="flex flex-wrap gap-4">
            {images.map((image) => (
              <Image src={image.url} width={200} height={200} className="object-contain" shadow="sm" />
            ))}
          </div>
        </Tab>
        <Tab key="title" title="제목">
          sample1
        </Tab>
        <Tab key="description" title="설명글">
          sample1
        </Tab>
        <Tab key="options" title="옵션">
          sample1
        </Tab>
      </Tabs>
    </div>
  );
};
