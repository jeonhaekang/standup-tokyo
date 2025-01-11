"use client";

import { supabase } from "@/configs/supabase";
import { Button, Divider, Input } from "@nextui-org/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { GoLinkExternal } from "react-icons/go";
import { toast } from "react-toastify";
import { useProduct } from "../content";
import { ContainerForm } from "./container-form";
import { SearchHscode } from "./search-hscde";

export const DefaultForm = () => {
  const queryClient = useQueryClient();
  const { getErrorProps } = useProduct();

  const {
    product: { id: productId, originUrl, shopUrl },
    form,
  } = useProduct();

  const naverProductForm = useForm<{ id: string }>();

  const { data } = useQuery({
    queryKey: ["naverProducts", productId],
    queryFn: async () => {
      const { data, error } = await supabase.from("naverProducts").select().eq("productId", productId);
      if (error) throw error;

      return data;
    },
  });

  const { mutate } = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("naverProducts").upsert({ id, productId });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("네이버 상품 등록이 완료되었습니다.");
    },
    onError: () => {
      toast.error("네이버 상품 등록에 실패했습니다.");
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["naverProducts", productId] });
    },
  });

  return (
    <div className="flex flex-col gap-6">
      <ContainerForm className="flex flex-col gap-4">
        <Input isReadOnly label="상품 번호" labelPlacement="outside" placeholder="상품 번호" {...form.register("id")} />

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

        <Divider />

        <div className="flex gap-2">
          <Input
            value={form.watch("invoiceTitle") ?? ""}
            label="인보이스 영문명"
            labelPlacement="outside"
            placeholder="인보이스 영문명을 입력해 주세요."
            {...form.register("invoiceTitle")}
          />

          <Input
            label="인보이스 가격"
            labelPlacement="outside"
            placeholder="인보이스 가격을 입력해 주세요."
            {...form.register("invoicePrice")}
          />

          <Input
            value={form.watch("invoiceCode") ?? ""}
            label="HSCODE"
            labelPlacement="outside"
            placeholder="HSCODE를 입력해 주세요."
            {...form.register("invoiceCode")}
          />
        </div>

        <SearchHscode
          onPress={({ code, name }) => {
            form.setValue("invoiceCode", code);
            form.setValue("invoiceTitle", name);
          }}
        />
      </ContainerForm>

      <Divider />

      <form onSubmit={naverProductForm.handleSubmit(({ id }) => mutate(id))}>
        <Input
          isRequired
          label="네이버 상품 번호"
          labelPlacement="outside"
          placeholder="네이버 상품 번호를 입력해 주세요."
          description={data && `현재 등록된 상품 번호 : ${data.map((item) => item.id).join(", ")}`}
          {...naverProductForm.register("id", {
            required: {
              value: true,
              message: "네이버 상품 번호를 입력해주세요.",
            },
          })}
        />

        <Button type="submit" size="sm" color="primary" variant="flat" className="mt-2">
          등록
        </Button>
      </form>
    </div>
  );
};
