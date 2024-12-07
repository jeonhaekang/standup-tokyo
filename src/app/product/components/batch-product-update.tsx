import { updateProducts } from "@/apis/product";
import { NestingSelector } from "@/components/nesting-selector";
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
import { useMutation } from "@tanstack/react-query";
import { Controller, useForm } from "react-hook-form";
import { BiSolidCalculator } from "react-icons/bi";
import { toast } from "react-toastify";
import { CalculateModalForm } from "../[productId]/components/calculate-modal-form";

export const BatchProductUpdate = ({
  productIds,
  isOpen,
  onOpenChange,
  onClose,
}: ReturnType<typeof useDisclosure> & { productIds: number[] }) => {
  const form = useForm<ProductTable["Update"]>();

  const calculateModal = useDisclosure();

  const { mutate: updateProductsMutate } = useMutation({
    mutationFn: (product: ProductTable["Update"]) => updateProducts({ ids: productIds, product }),
    onSuccess: () => {
      toast("상품을 수정하였습니다.", { type: "success" });
      form.reset();
      onClose();
    },
    onError: () => toast("상품 수정에 실패하였습니다.", { type: "error" }),
  });

  return (
    <>
      <CalculateModalForm
        onSubmit={({ price, deliveryPrice }) => {
          form.setValue("naverPrice", price);
          form.setValue("deliveryPrice", deliveryPrice);
        }}
        {...calculateModal}
      />

      <Modal isOpen={isOpen} onOpenChange={onOpenChange} size="3xl">
        <ModalContent>
          {() => (
            <form
              onSubmit={form.handleSubmit(
                (product) => {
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
                  type="number"
                  value={form.watch("naverPrice") ?? ""}
                  label="상품 가격"
                  labelPlacement="outside"
                  placeholder="상품 가격을 입력해주세요."
                  endContent={
                    <Button
                      size="sm"
                      isIconOnly
                      variant="light"
                      className="text-lg text-gray-500"
                      onPress={calculateModal.onOpen}
                    >
                      <BiSolidCalculator />
                    </Button>
                  }
                  {...form.register("naverPrice")}
                />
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
    </>
  );
};
