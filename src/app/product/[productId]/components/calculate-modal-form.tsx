import {
  Button,
  Divider,
  Input,
  Modal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  useDisclosure,
} from "@nextui-org/react";
import { useForm } from "react-hook-form";
import { BiSolidCalculator } from "react-icons/bi";

interface CalculateForm {
  price: string;
  rate: string;
  naverDelivery: string;
  deliveryKorea: string;
  deliveryJapan: string;
  margin: string;
}

export const CalculateModalForm = ({
  price = "0",
  isOpen,
  onOpenChange,
  onClose,
  onSubmit,
}: ReturnType<typeof useDisclosure> & {
  price?: string;
  onSubmit: (values: { price: string; deliveryPrice: string }) => void;
}) => {
  const { handleSubmit, register, watch, reset } = useForm<CalculateForm>({ defaultValues: { price } });

  return (
    <Modal isOpen={isOpen} onOpenChange={onOpenChange} size="sm">
      <ModalContent>
        {() => (
          <form
            onSubmit={handleSubmit(({ price, rate, naverDelivery, deliveryKorea, deliveryJapan, margin }) => {
              const _price =
                ((Number(price) + Number(margin) + Number(deliveryKorea) + Number(deliveryJapan)) / 100) * Number(rate);

              onSubmit({ price: String(_price - Number(naverDelivery)), deliveryPrice: naverDelivery });
              reset();
              onClose();
            })}
          >
            <ModalHeader>가격 계산</ModalHeader>

            <ModalBody>
              <div className="flex flex-col gap-4">
                <Input
                  {...register("price", { required: true })}
                  type="number"
                  label="상품 가격"
                  value={watch("price")}
                  isRequired
                  labelPlacement="outside"
                  placeholder="상품 가격을 입력해주세요."
                />

                <Input
                  {...register("rate", { required: true })}
                  type="number"
                  label="환율"
                  defaultValue="930"
                  isRequired
                  labelPlacement="outside"
                  placeholder="환율을 입력해주세요."
                />
                <Input
                  {...register("margin", { required: true })}
                  type="number"
                  label="마진"
                  isRequired
                  labelPlacement="outside"
                  placeholder="마진을 입력해주세요."
                  description="퍼센트가 아닌 엔화로 입력해주세요."
                />
                <Input
                  {...register("deliveryJapan", { required: true })}
                  type="number"
                  label="국내 배송비"
                  isRequired
                  labelPlacement="outside"
                  placeholder="국내 배송비를 입력해주세요."
                />
                <Input
                  {...register("deliveryKorea", { required: true })}
                  type="number"
                  label="해외 배송비"
                  isRequired
                  labelPlacement="outside"
                  placeholder="해외 배송비를 입력해주세요."
                />

                <Divider />

                <Input
                  {...register("naverDelivery", { required: true })}
                  type="number"
                  label="배송비"
                  isRequired
                  labelPlacement="outside"
                  placeholder="배송비를 입력해주세요."
                  description="스토어에 입력될 배송비입니다."
                />
              </div>
            </ModalBody>

            <ModalFooter>
              <Button isIconOnly type="submit" color="primary" className="text-lg">
                <BiSolidCalculator />
              </Button>
            </ModalFooter>
          </form>
        )}
      </ModalContent>
    </Modal>
  );
};
