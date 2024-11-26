"use client";

import { getAllProduct } from "@/apis/product";
import { Card, CardBody, CardHeader, Chip, Divider, Image } from "@nextui-org/react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";

export default function Product() {
  const { data: products } = useQuery({
    queryKey: ["products"],
    queryFn: () => getAllProduct(),
  });

  return (
    <div className="flex flex-col gap-4">
      <h2 className=" text-2xl font-semibold">상품 관리</h2>

      <Divider className="w-full" />

      <div className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-4">
        {products?.map(({ id, title, images, options, url }) => (
          // <Link key={id} href={"/product"}>
          <Card key={id}>
            <CardHeader className="flex flex-col gap-2">
              <h3 className="line-clamp-2 text-sm font-bold">{title}</h3>

              <ul className="flex gap-1 flex-wrap">
                {options.map(({ id, name }) => (
                  <li key={id}>
                    <Chip size="sm" variant="flat">
                      {name}
                    </Chip>
                  </li>
                ))}
              </ul>

              <Link href={url} target="_blank">
                링크
              </Link>
            </CardHeader>
            <CardBody>
              <Image src={images[0].url} alt="product_image" className="object-cover" />
            </CardBody>
          </Card>
          // </Link>
        ))}
      </div>
    </div>
  );
}
