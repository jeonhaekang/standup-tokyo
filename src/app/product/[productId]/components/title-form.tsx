"use client";

import { openai } from "@/configs/openai";
import { Button, Checkbox, Input } from "@nextui-org/react";
import { useMutation } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { toast } from "react-toastify";
import { useProduct } from "../content";
import { ContainerForm } from "./container-form";

const defaultPrompt = "이 제목을 한국어로 번역해주세요. 쇼핑몰에 상품 제목으로 등록될 예정이에요.";
const shortPrompt = `${defaultPrompt} 상품명과 핵심 키워드만 남기고 번역해주세요.`;

export const TitleForm = () => {
  const { getErrorProps } = useProduct();
  const [useShort, setUseShort] = useState(false);

  const {
    product: { title, originTitle, originUrl },
    form,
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
          { role: "user", content: originTitle },
        ],
      });

      return choices[0].message.content;
    },
    onSuccess: (translated) => {
      form.setValue("title", translated);
      toast("번역에 성공하였습니다.", { type: "success" });
    },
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

      <ContainerForm className="flex flex-col gap-4">
        <Input
          isRequired
          label="상품명"
          description={`원본 상품명 : ${originTitle}`}
          labelPlacement="outside"
          placeholder="상품명을 입력해 주세요."
          value={title ?? ""}
          endContent={<span className="text-xs text-gray-600">{title?.length}/50</span>}
          {...form.register("title", {
            required: {
              value: true,
              message: "상품명을 입력해주세요.",
            },
            maxLength: {
              value: 50,
              message: "최대 글자를 초과하였습니다.",
            },
          })}
          {...getErrorProps("title")}
        />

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
      </ContainerForm>

      <Link href={originUrl} target="_blank" className="text-sm text-blue-500">
        판매 페이지 바로가기
      </Link>
    </div>
  );
};
