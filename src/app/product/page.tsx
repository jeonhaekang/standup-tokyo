"use client";

import { getAllProduct } from "@/apis/product";
import { Card, CardBody, Divider } from "@nextui-org/react";
import { useQuery } from "@tanstack/react-query";
import Image from "next/image";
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

      <div className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-4">
        {products?.map(({ id, title, images, options, url }) => (
          <Link key={id} href={"/product"}>
            <Card key={id}>
              <CardBody className="flex flex-col gap-3">
                <h3 className="line-clamp-2 text-sm font-bold">{title}</h3>

                <div className="flex flex-wrap gap-1 text-xs">
                  {options.slice(0, 3).map(({ id, name }) => (
                    <span key={id} className="bg-yellow-300/50">
                      {name}
                    </span>
                  ))}

                  {options.length > 3 && <span>+{options.length - 3}</span>}
                </div>

                <Link href={url} target="_blank" className="truncate text-sm text-blue-500 hover:underline">
                  판매링크 바로가기
                </Link>
                <div className="aspect-w-1 aspect-h-1 relative">
                  <Image fill src={images[0].url} alt="product_image" className="object-contain" />
                </div>
              </CardBody>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
