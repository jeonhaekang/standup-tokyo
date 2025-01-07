import { supabase } from "@/configs/supabase";
import { Button, Input } from "@nextui-org/react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";

export const UpdateWeightForm = ({
  orderNumber,
  defaultWeight,
  sheetId,
}: {
  orderNumber: string;
  defaultWeight?: string;
  sheetId: string;
}) => {
  const queryClient = useQueryClient();

  const form = useForm<{ weight?: string }>({ defaultValues: { weight: defaultWeight } });

  const { mutate } = useMutation({
    mutationFn: async (weight?: string) => {
      const { error } = await supabase.from("orders").update({ weight }).eq("orderNumber", orderNumber);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success(`박스 무게를 등록하였습니다. [${orderNumber}]`);
    },
    onError: () => {
      toast.error(`박스 무게 등록에 실패하였습니다. [${orderNumber}]`);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["sheet", sheetId] });
    },
  });

  return (
    <form className="flex gap-2" onSubmit={form.handleSubmit(({ weight }) => mutate(weight))}>
      <Input
        step={0.001}
        type="number"
        size="sm"
        placeholder="박스 무게"
        endContent={<span className="text-xs">kg</span>}
        {...form.register("weight")}
      />

      <Button type="submit" size="sm" color="primary" variant="flat">
        등록
      </Button>
    </form>
  );
};
