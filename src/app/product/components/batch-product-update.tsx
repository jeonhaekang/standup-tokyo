import { updateProducts } from "@/apis/product";
import { NestingSelector } from "@/components/nesting-selector";
import { supabase } from "@/configs/supabase";
import { ProductTable } from "@/types/common";
import {
  Button,
  Input,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  useDisclosure,
} from "@nextui-org/react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Controller, useForm } from "react-hook-form";
import { toast } from "react-toastify";

export const BatchProductUpdate = ({
  products,
  isOpen,
  onOpenChange,
  onClose,
}: ReturnType<typeof useDisclosure> & { products: ProductTable["Row"][] }) => {
  const queryClient = useQueryClient();

  const form = useForm<ProductTable["Update"] & { titlePrefix: string }>();

  const productIds = products.map((product) => product.id);

  const { mutate: updateProductsMutate } = useMutation({
    mutationFn: (product: ProductTable["Update"]) => updateProducts({ ids: productIds, product }),
    onSuccess: () => {
      toast("상품을 수정하였습니다.", { type: "success" });
      form.reset();
      onClose();
    },
    onError: () => toast("상품 수정에 실패하였습니다.", { type: "error" }),
  });

  const { mutateAsync: updateProductTitleWithPrefix } = useMutation({
    mutationFn: async (prefix: string) => {
      const updates = products.map((product) => {
        return supabase
          .from("products")
          .update({ title: `${prefix} ${product.title ?? product.originTitle}` })
          .eq("id", product.id);
      });

      const results = await Promise.all(updates);

      results.forEach(({ error }) => {
        if (error) throw error;
      });

      return results;
    },
    onError: () => {
      toast.error("머릿말 추가에 실패하였습니다.");
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
    },
  });

  return (
    <Modal isOpen={isOpen} onOpenChange={onOpenChange} size="xl">
      <ModalContent>
        {() => (
          <form
            onSubmit={form.handleSubmit(
              async ({ titlePrefix, ...product }) => {
                if (titlePrefix) {
                  await updateProductTitleWithPrefix(titlePrefix);
                }

                const cleanedProduct = Object.fromEntries(Object.entries(product).filter(([, value]) => value));
                updateProductsMutate(cleanedProduct);
              },
              (error) => {
                console.log(error);
              }
            )}
          >
            <ModalHeader>일괄 편집</ModalHeader>

            <ModalBody className="flex flex-col gap-6 h-[500px] overflow-y-scroll">
              <Input
                label="제목 머릿말"
                labelPlacement="outside"
                placeholder="제목의 머릿말을 입력해주세요."
                {...form.register("titlePrefix")}
              />

              <div className="flex gap-2">
                <Input
                  label="브랜드명"
                  labelPlacement="outside"
                  placeholder="브랜드명을 입력해주세요."
                  {...form.register("brand")}
                />

                <Input
                  label="제조사"
                  labelPlacement="outside"
                  placeholder="제조사를 입력해주세요."
                  {...form.register("produceCompany")}
                />

                <Input
                  label="수입사"
                  labelPlacement="outside"
                  placeholder="수입사를 입력해주세요."
                  {...form.register("importCompany")}
                />
              </div>

              <Input
                type="number"
                label="배송료"
                labelPlacement="outside"
                placeholder="배송료를 입력해주세요.."
                value={form.watch("deliveryPrice") ?? ""}
                {...form.register("deliveryPrice", {
                  max: { value: 100000, message: "최대 10만원까지 입력할 수 있습니다." },
                })}
              />

              <div className="flex flex-col gap-2">
                <p className="text-sm">카테고리</p>

                <Controller
                  name="categoryCode"
                  control={form.control}
                  render={({ field }) => <NestingSelector {...field} />}
                />
              </div>
            </ModalBody>

            <ModalFooter>
              <Button type="submit" color="primary">
                수정
              </Button>
            </ModalFooter>
          </form>
        )}
      </ModalContent>
    </Modal>
  );
};
