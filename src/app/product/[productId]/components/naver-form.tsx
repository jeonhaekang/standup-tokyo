import { NestingSelector } from "@/components/nesting-selector";
import { DELIVERY_CODE } from "@/constants/deliveryCode";
import { ORIGIN_CODE } from "@/constants/originCode";
import { ProductTable } from "@/types/common";
import {
  Button,
  Divider,
  Input,
  Radio,
  RadioGroup,
  Select,
  SelectItem,
  Textarea,
  useDisclosure,
} from "@nextui-org/react";
import { useEffect } from "react";
import { Controller } from "react-hook-form";
import { BiSolidCalculator } from "react-icons/bi";
import { useProduct } from "../content";
import { CalculateModalForm } from "./calculate-modal-form";
import { ContainerForm } from "./container-form";

const status = ["신상품", "중고상품"] as const;
const taxStatus = ["과세상품", "면세상품", "영세상품"] as const;
const optionStatus = ["단독형", "조합형"] as const;
const deliveryType = ["택배‚ 소포‚ 등기", "직접배송(화물배달)"] as const;
const deliveryOption = ["무료", "조건부 무료", "유료", "수량별", "구간별"] as const;
const deliveryPaymentType = ["선결제", "착불"] as const;

const generateDynamicCombinations = (input: string = "") => {
  const categories = input.split("\n").map((line) => line.split(","));
  const combinations: string[] = [];

  const combine = (currentCombination: string[], depth: number): void => {
    if (depth === categories.length) {
      combinations.push(currentCombination.join(","));
      return;
    }

    categories[depth].forEach((item) => {
      combine([...currentCombination, item], depth + 1);
    });
  };

  combine([], 0);
  return combinations;
};

export const NaverForm = () => {
  const { product, originProduct, form, getErrorProps } = useProduct();
  const calculateModal = useDisclosure();

  const updateInventoryCount = (values: string[]): string => {
    return Array.from({ length: values.length })
      .map(() => 100)
      .join("\n");
  };

  const parseInventoryFromOptionValues = (optionValues: string | undefined, defaultCount: number = 100): string => {
    return (
      optionValues
        ?.split("\n")
        .map((line) =>
          line
            .split(",")
            .map(() => defaultCount)
            .join(",")
        )
        .join("\n") ?? ""
    );
  };

  const updateOptionValuesForStandalone = (product: ProductTable["Row"]) => {
    form.setValue("optionValues", product.optionValues);
    form.setValue("optionInventoryCount", parseInventoryFromOptionValues(product.optionValues ?? ""));
  };

  const updateOptionValuesForCombination = (product: ProductTable["Row"]) => {
    const values = generateDynamicCombinations(product.optionValues ?? "");
    form.setValue("optionValues", values.join("\n"));
    form.setValue("optionInventoryCount", updateInventoryCount(values));
  };

  const updateProductOption = (value: string) => {
    switch (value) {
      case "단독형":
        updateOptionValuesForStandalone(originProduct);
        break;

      case "조합형":
        updateOptionValuesForCombination(originProduct);
        break;
    }
  };

  useEffect(() => {
    if (!product.optionInventoryCount) updateProductOption(product.optionStatus);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div>
      <CalculateModalForm
        price={product.price}
        onSubmit={({ price, deliveryPrice }) => {
          form.setValue("naverPrice", price);
          form.setValue("deliveryPrice", deliveryPrice);
        }}
        {...calculateModal}
      />

      <ContainerForm className="flex flex-col gap-8 pb-[100px]">
        <RadioGroup
          label="상품 분류"
          defaultValue={product.status}
          orientation="horizontal"
          classNames={{ label: "text-sm text-gray-800" }}
          onChange={({ target: { value } }) => form.setValue("status", value)}
        >
          {status.map((label) => (
            <Radio key={label} value={label}>
              {label}
            </Radio>
          ))}
        </RadioGroup>

        <RadioGroup
          label="세금 분류"
          defaultValue={product.taxStatus}
          orientation="horizontal"
          classNames={{ label: "text-sm text-gray-800" }}
          onChange={({ target: { value } }) => form.setValue("taxStatus", value)}
        >
          {taxStatus.map((label) => (
            <Radio key={label} value={label}>
              {label}
            </Radio>
          ))}
        </RadioGroup>

        <Input
          isRequired
          value={product.naverPrice ?? ""}
          type="number"
          label="상품가격"
          labelPlacement="outside"
          placeholder="상품 가격을 입력해주세요."
          description="상품 가격은 10원 단위로 입력해주세요."
          {...getErrorProps("naverPrice")}
          {...form.register("naverPrice", { required: { value: true, message: "상품 가격을 입력해주세요." } })}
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
        />

        <Input
          isRequired
          label="브랜드명"
          labelPlacement="outside"
          placeholder="브랜드명을 입력해주세요."
          {...getErrorProps("brand")}
          {...form.register("brand", { required: { value: true, message: "브랜드명을 입력해주세요." } })}
        />

        <Select
          selectionMode="single"
          label="원산지 코드"
          labelPlacement="outside"
          defaultSelectedKeys={[product.originCode]}
          onChange={({ target: { value } }) => form.setValue("originCode", value)}
        >
          {ORIGIN_CODE.map(({ code, label }) => (
            <SelectItem key={code}>{label}</SelectItem>
          ))}
        </Select>

        <Input
          isRequired
          label="수입사"
          labelPlacement="outside"
          placeholder="수입사를 입력해주세요."
          {...getErrorProps("importCompany")}
          {...form.register("importCompany", { required: { value: true, message: "수입사를 입력해주세요." } })}
        />

        <div className="flex flex-col gap-2">
          <p className="text-sm">
            카테고리 <span className="text-red-500">*</span>
          </p>

          <Controller
            name="categoryCode"
            control={form.control}
            rules={{ required: { value: true, message: "카테고리를 선택해주세요." } }}
            render={({ field }) => <NestingSelector {...field} selectedId={product.categoryCode} />}
          />
        </div>

        <Divider />

        <RadioGroup
          label="옵션 분류"
          defaultValue={product.optionStatus}
          orientation="horizontal"
          classNames={{ label: "text-sm text-gray-800" }}
          onChange={({ target: { value } }) => {
            updateProductOption(value);
            form.setValue("optionStatus", value);
          }}
        >
          {optionStatus.map((label) => (
            <Radio key={label} value={label}>
              {label}
            </Radio>
          ))}
        </RadioGroup>

        <Textarea
          value={product.optionName ?? ""}
          isRequired
          label="옵션명"
          labelPlacement="outside"
          placeholder={`ex)\n컬러\n사이즈`}
          description="옵션은 줄바꿈으로 구분합니다."
          {...getErrorProps("optionName")}
          {...form.register("optionName", { required: { value: true, message: "옵션명을 입력해주세요." } })}
        />

        <Textarea
          value={product.optionValues ?? ""}
          isRequired
          label="옵션 상세"
          labelPlacement="outside"
          placeholder={`ex)\nBEIGE,DARK,BROWN\nXS,S,M,L,XL,XXL`}
          description="옵션명과 동일하게 작성합니다."
          {...getErrorProps("optionValues")}
          {...form.register("optionValues", { required: { value: true, message: "옵션 상세를 입력해주세요." } })}
        />

        <div>
          <Textarea
            value={product.optionInventoryCount ?? ""}
            label="옵션 재고"
            labelPlacement="outside"
            placeholder={`ex)\n10,20\n30,40`}
            description="재고 동기화는 조합형에서만 작동합니다."
            {...getErrorProps("optionInventoryCount")}
            {...form.register("optionInventoryCount", {
              required: { value: true, message: "옵션 재고를 입력해주세요." },
            })}
          />

          <button
            type="button"
            className="text-blue-500 text-xs"
            onClick={() => {
              if (product.optionStatus === "조합형") {
                form.setValue("optionInventoryCount", updateInventoryCount(product.optionValues?.split("\n") ?? []));
              }
            }}
          >
            재고 동기화
          </button>
        </div>

        <Divider />

        <RadioGroup
          label="배송 분류"
          defaultValue={product.deliveryType}
          orientation="horizontal"
          classNames={{ label: "text-sm text-gray-800" }}
          onChange={({ target: { value } }) => form.setValue("deliveryType", value)}
        >
          {deliveryType.map((label) => (
            <Radio key={label} value={label}>
              {label}
            </Radio>
          ))}
        </RadioGroup>

        <RadioGroup
          label="배송 옵션"
          defaultValue={product.deliveryOption}
          orientation="horizontal"
          classNames={{ label: "text-sm text-gray-800" }}
          onChange={({ target: { value } }) => form.setValue("deliveryOption", value)}
        >
          {deliveryOption.map((label) => (
            <Radio key={label} value={label}>
              {label}
            </Radio>
          ))}
        </RadioGroup>

        <RadioGroup
          label="배송 지불"
          defaultValue={product.deliveryPaymentType}
          orientation="horizontal"
          classNames={{ label: "text-sm text-gray-800" }}
          onChange={({ target: { value } }) => form.setValue("deliveryPaymentType", value)}
        >
          {deliveryPaymentType.map((label) => (
            <Radio key={label} value={label}>
              {label}
            </Radio>
          ))}
        </RadioGroup>

        <Select
          selectionMode="single"
          label="배송사 코드"
          labelPlacement="outside"
          defaultSelectedKeys={[product.deliveryCode]}
          onChange={({ target: { value } }) => form.setValue("deliveryCode", value)}
        >
          {DELIVERY_CODE.map(({ code, label }) => (
            <SelectItem key={code}>{label}</SelectItem>
          ))}
        </Select>

        <Input
          isRequired
          type="number"
          label="배송료"
          value={product.deliveryPrice ?? ""}
          labelPlacement="outside"
          placeholder="배송료를 입력해주세요."
          {...getErrorProps("deliveryPrice")}
          {...form.register("deliveryPrice", {
            required: { value: true, message: "배송료를 입력해주세요." },
            max: { value: 100000, message: "최대 10만원까지 입력할 수 있습니다." },
          })}
        />

        <Input
          isRequired
          type="number"
          label="환불 배송료"
          labelPlacement="outside"
          placeholder="환불 배송료를 입력해주세요."
          {...getErrorProps("deliveryReturnPrice")}
          {...form.register("deliveryReturnPrice", {
            required: { value: true, message: "환불 배송료를 입력해주세요." },
            max: { value: 100000, message: "최대 10만원까지 입력할 수 있습니다." },
          })}
        />

        <Input
          isRequired
          type="number"
          label="교환 배송료"
          labelPlacement="outside"
          placeholder="교환 배송료를 입력해주세요."
          {...getErrorProps("deliveryExchangePrice")}
          {...form.register("deliveryExchangePrice", {
            required: { value: true, message: "교환 배송료를 입력해주세요." },
            max: { value: 100000, message: "최대 10만원까지 입력할 수 있습니다." },
          })}
        />

        <Divider />

        <Input
          isRequired
          label="A/S연락처"
          labelPlacement="outside"
          placeholder="A/S연락처를 입력해주세요."
          {...getErrorProps("AsPhone")}
          {...form.register("AsPhone", { required: { value: true, message: "A/S연락처를 입력해주세요." } })}
        />

        <Textarea
          isRequired
          label="A/S설명"
          labelPlacement="outside"
          placeholder="A/S설명을 입력해주세요."
          {...getErrorProps("AsDescription")}
          {...form.register("AsDescription", { required: { value: true, message: "A/S설명을 입력해주세요." } })}
        />
      </ContainerForm>
    </div>
  );
};
