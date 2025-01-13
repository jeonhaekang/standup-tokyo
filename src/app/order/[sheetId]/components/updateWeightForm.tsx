import { supabase } from "@/configs/supabase";
import { Button, Input } from "@nextui-org/react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";

interface Form {
  weight: number;
}

export const UpdateWeightForm = ({
  orderNumber,
  defaultValues,
  sheetId,
}: {
  orderNumber: string;
  defaultValues?: {
    weight: number;
  };
  sheetId: string;
}) => {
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

      <Button type="submit" size="sm" color="primary" variant="flat">
        등록
      </Button>
    </form>
  );
};
