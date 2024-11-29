"use client";

import { updateProduct } from "@/apis/product";
import { openai } from "@/configs/openai";
import { Button, Checkbox, Input } from "@nextui-org/react";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "react-toastify";
import { useProduct } from "../content";

const defaultPrompt = "이 제목을 한국어로 번역해주세요. 쇼핑몰에 상품 제목으로 등록될 예정이에요.";
const shortPrompt = `${defaultPrompt} 상품명과 핵심 키워드만 남기고 번역해주세요.`;

export const TitleForm = () => {
  const [useShort, setUseShort] = useState(false);

  const {
    product: { id, title, translatedTitle },
    form: {
      register,
      setValue,
      formState: { errors },
    },
  } = useProduct();

  const { mutate: translateToGPTMutate, isLoading: isGPTLoading } = useMutation({
    mutationFn: async () => {
      const { choices } = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: useShort ? defaultPrompt : shortPrompt,
          },
          { role: "user", content: title },
        ],
      });

      const translated = choices[0].message.content;
      setValue("translatedTitle", translated);

      await updateProduct({ id, product: { translatedTitle: translated } });
    },
    onSuccess: () => toast("번역에 성공하였습니다.", { type: "success" }),
    onError: () => toast("번역에 실패하였습니다.", { type: "error" }),
  });

  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-2">
        <Button variant="flat" color="secondary" isLoading={isGPTLoading} onPress={() => translateToGPTMutate()}>
          GPT번역
        </Button>

        <Checkbox isSelected={useShort} onChange={({ target: { checked } }) => setUseShort(checked)} size="sm">
          요약 번역
        </Checkbox>
      </div>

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

      <div>
        <Button type="submit" color="primary" variant="flat">
          제목 수정
        </Button>
      </div>
    </div>
  );
};
