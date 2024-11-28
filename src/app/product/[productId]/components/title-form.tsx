"use client";

import { Button, Input } from "@nextui-org/react";
import { useEffect } from "react";
import { useProduct } from "../content";

export const TitleForm = () => {
  const {
    product: { title },
    form: {
      register,
      watch,
      setValue,
      formState: { errors },
    },
  } = useProduct();

  useEffect(() => {
    if (!watch("translatedTitle")) {
      setValue("translatedTitle", watch("title"));
    }
  }, []);

  return (
    <div>
      <Input
        label="상품명"
        errorMessage={errors.translatedTitle?.message}
        description={`원본 상품명 : ${title}`}
        labelPlacement="outside"
        placeholder="상품명을 입력해 주세요."
        isRequired
        isInvalid={!!errors.translatedTitle}
        {...register("translatedTitle", {
          required: true,
          maxLength: {
            value: 100,
            message: "최대 글자를 초과하였습니다.",
          },
        })}
        endContent={<span className="text-xs text-gray-600">{watch("translatedTitle")?.length}/100</span>}
      />

      <Button type="submit" color="primary" variant="flat" className="mt-4">
        제목 수정
      </Button>
    </div>
  );
};
