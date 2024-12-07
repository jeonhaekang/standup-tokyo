"use client";

import { ProductTable } from "@/types/common";
import { Button, Divider, Input } from "@nextui-org/react";
import { useForm } from "react-hook-form";

export const ProductForm = () => {
  const form = useForm<ProductTable["Insert"]>({ defaultValues: { source: "직접입력" } });

  return (
    <form className="p-4 flex flex-col gap-6" onSubmit={form.handleSubmit(() => {})}>
      <div>
        모든 정보를 원본 사이트 기준으로 작성해주세요. <span className="text-red-500">*</span>
      </div>

      <Input
        isRequired
        placeholder="상품명을 입력해주세요."
        label="상품명"
        labelPlacement="outside"
        {...form.register("originTitle", { required: { value: true, message: "상품명을 입력해주세요." } })}
      />

      <Input
        isRequired
        placeholder="상품 상세를 입력해주세요."
        label="상품 상세"
        labelPlacement="outside"
        {...form.register("originDescription", {
          required: { value: true, message: "상품 상세를 입력해주세요." },
        })}
      />

      <Input
        isRequired
        placeholder="상품 가격를 입력해주세요."
        label="상품 가격"
        labelPlacement="outside"
        {...form.register("price", {
          required: { value: true, message: "상품 가격을 입력해주세요." },
        })}
        endContent={<span className="text-sm text-gray-400">¥</span>}
      />

      <Input
        isRequired
        placeholder="판매 사이트 URL을 입력해주세요."
        label="판매 사이트 URL"
        labelPlacement="outside"
        {...form.register("originUrl", {
          required: { value: true, message: "판매 사이트 URL을 입력해주세요." },
        })}
      />

      <Divider />

      <Input
        isRequired
        placeholder="브랜드를 입력해주세요."
        label="브랜드"
        labelPlacement="outside"
        {...form.register("brand", {
          required: { value: true, message: "브랜드 입력해주세요." },
        })}
      />

      <Button type="submit" color="primary" variant="flat">
        상품 등록
      </Button>
    </form>
  );
};
