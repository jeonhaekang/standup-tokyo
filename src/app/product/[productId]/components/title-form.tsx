"use client";

import { Button, Input } from "@nextui-org/react";
import { useEffect } from "react";
import { useProduct } from "../content";

export const TitleForm = () => {
  const {
    product: { title, translatedTitle },
    form: {
      register,
      setValue,
      formState: { errors },
    },
  } = useProduct();

  useEffect(() => {
    if (!translatedTitle) {
      setValue("translatedTitle", title);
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
        endContent={<span className="text-xs text-gray-600">{translatedTitle?.length}/100</span>}
      />

      <Button type="submit" color="primary" variant="flat" className="mt-4">
        제목 수정
      </Button>
    </div>
  );
};
