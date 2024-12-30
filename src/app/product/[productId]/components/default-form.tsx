"use client";

import { Input } from "@nextui-org/react";
import Link from "next/link";
import { GoLinkExternal } from "react-icons/go";
import { useProduct } from "../content";
import { ContainerForm } from "./container-form";

export const DefaultForm = () => {
  const { getErrorProps } = useProduct();

  const {
    product: { originUrl, shopUrl },
    form,
  } = useProduct();

  return (
    <ContainerForm className="flex flex-col gap-4">
      <Input
        isRequired
        label="출처"
        labelPlacement="outside"
        placeholder="출처를 입력해 주세요."
        {...form.register("source", {
          required: {
            value: true,
            message: "출처를 입력해주세요.",
          },
        })}
        {...getErrorProps("source")}
      />
      <Input
        isRequired
        label="상품 가격"
        labelPlacement="outside"
        placeholder="상품 가격을 입력해 주세요."
        description={`엔화 가격을 입력해 주세요.`}
        {...form.register("price", {
          required: {
            value: true,
            message: "상품 가격을 입력해주세요.",
          },
        })}
        {...getErrorProps("price")}
      />
      <Input
        label="구매 페이지"
        labelPlacement="outside"
        placeholder="구매 페이지를 입력해 주세요."
        description="스크랩 페이지에서 구매 시 작성 불필요."
        startContent={
          shopUrl && (
            <Link href={shopUrl} target="_blank" className="text-sm text-blue-500">
              <GoLinkExternal />
            </Link>
          )
        }
        {...form.register("shopUrl")}
        {...getErrorProps("shopUrl")}
      />

      <Link href={originUrl} target="_blank" className="text-sm text-blue-500">
        스크랩 페이지 바로가기
      </Link>
    </ContainerForm>
  );
};
