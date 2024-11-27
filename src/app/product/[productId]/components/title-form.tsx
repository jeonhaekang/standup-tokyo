"use client";

import { Button, Input } from "@nextui-org/react";
import { useForm } from "react-hook-form";
import { useProduct } from "../content";

export const TitleForm = () => {
  const { product } = useProduct();

  const { title, translatedTitle } = product;

  const {
    register,
    watch,
    handleSubmit,
    formState: { errors },
  } = useForm<{ title: string }>({
    defaultValues: { title: translatedTitle ?? title },
  });

  return (
    <form
      onSubmit={handleSubmit((values) => {
        console.log(values);
      })}
    >
      <Input
        label="상품명"
        errorMessage={errors.title?.message}
        description={`원본 상품명 : ${title}`}
        labelPlacement="outside"
        placeholder="상품명을 입력해 주세요."
        isRequired
        isInvalid={!!errors.title}
        {...register("title", {
          maxLength: {
            value: 100,
            message: "최대 글자를 초과하였습니다.",
          },
        })}
        endContent={<span className="text-xs text-gray-600">{watch("title").length}/100</span>}
      />

      <Button type="submit" color="primary" variant="flat" className="mt-4">
        제목 수정
      </Button>
    </form>
  );
};
