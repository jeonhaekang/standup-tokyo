import { supabase } from "@/configs/supabase";
import { Button, Input } from "@nextui-org/react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";

interface Form {
  weight: number;
  localShippingCost: number;
  globalShippingCost: number;
}

export const UpdateWeightForm = ({
  orderNumber,
  itemsLength,
  defaultValues,
  sheetId,
}: {
  orderNumber: string;
  itemsLength: number;
  defaultValues?: {
    weight: number;
    localShippingCost: number;
    globalShippingCost: number;
  };
  sheetId: string;
}) => {
  const [shippingCostExpected, setShippingCostExpected] = useState(0);

  const queryClient = useQueryClient();

  const form = useForm<Form>({ defaultValues });

  const { mutate } = useMutation({
    mutationFn: async (values: Form) => {
      const { error } = await supabase.from("orders").update(values).eq("orderNumber", orderNumber);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success(`상품 정보를 업데이트 하였습니다. [${orderNumber}]`);
    },
    onError: () => {
      toast.error(`상품 정보 업데이트에 실패하였습니다. [${orderNumber}]`);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["sheet", sheetId] });
    },
  });

  const setWeight = (weight?: number) => {
    const _weight = weight || 0;

    if (_weight <= 0.5) {
      setShippingCostExpected(830);
    } else {
      const extraWeight = Math.ceil((_weight - 0.5) / 0.5); // 0.5 단위로 올림
      setShippingCostExpected(830 + extraWeight * 150);
    }
  };

  useEffect(() => {
    setWeight(defaultValues?.weight);

    const subscription = form.watch(({ weight }) => {
      setWeight(weight);
    });

    return () => subscription.unsubscribe();
  }, [form, defaultValues]);

  return (
    <form className="flex gap-2 items-center" onSubmit={form.handleSubmit((values) => mutate(values))}>
      <Input
        label="박스 무게"
        labelPlacement="outside"
        placeholder="1kg"
        description="박스 무게를 입력해 주세요."
        step={0.01}
        type="number"
        size="sm"
        endContent={<span className="text-xs">kg</span>}
        {...form.register("weight")}
      />

      <Input
        label="국내 배송비"
        labelPlacement="outside"
        placeholder="300"
        description="국내 배송비를 입력해 주세요."
        type="number"
        size="sm"
        endContent={<span className="text-xs">¥</span>}
        {...form.register("localShippingCost")}
      />

      <Input
        label="국제 배송비"
        labelPlacement="outside"
        placeholder="830"
        type="number"
        size="sm"
        description={"예상 국제 배송비 : " + String(Math.floor(shippingCostExpected / itemsLength)) + "¥"}
        endContent={<span className="text-xs">¥</span>}
        {...form.register("globalShippingCost")}
      />

      <Button type="submit" size="sm" color="primary" variant="flat">
        등록
      </Button>
    </form>
  );
};
