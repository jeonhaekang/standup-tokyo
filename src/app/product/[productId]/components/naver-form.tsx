import { NestingSelector } from "@/components/nesting-selector";
import { useProviders } from "@/components/Providers";
import { DELIVERY_CODE } from "@/constants/deliveryCode";
import { ORIGIN_CODE } from "@/constants/originCode";
import {
  Button,
  Divider,
  Dropdown,
  DropdownItem,
  DropdownMenu,
  DropdownTrigger,
  Input,
  Radio,
  RadioGroup,
  Select,
  SelectItem,
  Textarea,
} from "@nextui-org/react";
import { Controller } from "react-hook-form";
import { BiSolidCalculator } from "react-icons/bi";
import { toast } from "react-toastify";
import { useProduct } from "../content";
import { ContainerForm } from "./container-form";

const status = ["신상품", "중고상품"] as const;
const taxStatus = ["과세상품", "면세상품", "영세상품"] as const;
const optionStatus = ["옵션없음", "단독형", "조합형"] as const;
const deliveryType = ["택배‚ 소포‚ 등기", "직접배송(화물배달)"] as const;
const deliveryOption = ["무료", "조건부 무료", "유료", "수량별", "구간별"] as const;
const deliveryPaymentType = ["선결제", "착불"] as const;

export const NaverForm = () => {
  const { product, form, getErrorProps } = useProduct();
  const {
    constants: { rate },
  } = useProviders();

  const validateDeliveryPrice = (value: string | null, name: string) => {
    if (value && Number(value) % 10 !== 0) {
      return name;
    }

    return true;
  };

  return (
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
        {...form.register("naverPrice", {
          required: { value: true, message: "상품 가격을 입력해주세요." },
          validate: (value) => validateDeliveryPrice(value, "상품 가격은 10원 단위로 입력해야 합니다."),
        })}
        endContent={
          <Dropdown>
            <DropdownTrigger>
              <Button size="sm" isIconOnly variant="light" className="text-lg text-gray-500">
                <BiSolidCalculator />
              </Button>
            </DropdownTrigger>

            <DropdownMenu
              onAction={async (percent) => {
                const _rate = Number(rate) / 100;
                const _margin = Number(percent) / 100;
                if (!rate.trim() || !Number.isFinite(_rate) || _rate <= 0 || !product.price.trim() || !Number.isFinite(Number(product.price)) || Number(product.price) <= 0) {
                  toast.error("기본 환율과 상품 가격을 먼저 설정해 주세요.");
                  return;
                }

                const _value = Math.ceil(((Number(product.price) + Number(product.price) * _margin) * _rate) / 10) * 10;

                form.setValue("naverPrice", String(_value));
              }}
            >
              {[0, 5, 8, 10, 12, 15, 20, 30, 40].map((percent) => (
                <DropdownItem key={percent} value={percent} textValue={String(percent)}>
                  {percent}%
                </DropdownItem>
              ))}
            </DropdownMenu>
          </Dropdown>
        }
      />

      <Input
        type="number"
        label="세일액"
        labelPlacement="outside"
        placeholder="세일액을 입력해주세요."
        {...form.register("sale")}
      />

      <div className="flex gap-4">
        <Input
          isRequired
          label="브랜드명"
          labelPlacement="outside"
          placeholder="브랜드명을 입력해주세요."
          {...getErrorProps("brand")}
          {...form.register("brand", { required: { value: true, message: "브랜드명을 입력해주세요." } })}
        />

        <Input
          isRequired
          label="제조사"
          labelPlacement="outside"
          placeholder="제조사를 입력해주세요."
          {...getErrorProps("produceCompany")}
          {...form.register("produceCompany", { required: { value: true, message: "제조사를 입력해주세요." } })}
        />

        <Input
          isRequired
          label="수입사"
          labelPlacement="outside"
          placeholder="수입사를 입력해주세요."
          {...getErrorProps("importCompany")}
          {...form.register("importCompany", { required: { value: true, message: "수입사명을 입력해주세요." } })}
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
      </div>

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
        onChange={({ target: { value } }) => form.setValue("optionStatus", value)}
      >
        {optionStatus.map((label) => (
          <Radio key={label} value={label}>
            {label}
          </Radio>
        ))}
      </RadioGroup>

      <Input
        type="number"
        label="총재고"
        labelPlacement="outside"
        placeholder="총 재고를 입력해주세요."
        description="옵션 없음의 경우 입력합니다."
        {...form.register("inventoryCount")}
      />

      <div className="flex gap-4">
        <Textarea
          label="옵션명"
          labelPlacement="outside"
          placeholder={`ex)\n컬러\n사이즈`}
          description="옵션은 줄바꿈으로 구분합니다."
          {...form.register("optionName")}
        />

        <Textarea
          label="옵션 상세"
          labelPlacement="outside"
          placeholder={`ex)\nBEIGE,DARK,BROWN\nXS,S,M,L,XL,XXL`}
          description="옵션명과 동일하게 작성합니다."
          {...form.register("optionValues")}
        />

        <Textarea
          label="옵션 재고"
          labelPlacement="outside"
          placeholder={`ex)\n10,20\n30,40`}
          {...form.register("optionInventoryCount")}
        />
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
          validate: (value) => validateDeliveryPrice(value, "배송료는 10원 단위로 입력해야 합니다."),
        })}
      />

      <div className="flex gap-4">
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
            validate: (value) => validateDeliveryPrice(value, "환불 배송료는 10원 단위로 입력해야 합니다."),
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
            validate: (value) => validateDeliveryPrice(value, "교환 배송료는 10원 단위로 입력해야 합니다."),
          })}
        />
      </div>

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
  );
};
