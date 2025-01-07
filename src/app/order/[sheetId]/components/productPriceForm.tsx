import { supabase } from "@/configs/supabase";
import { Input } from "@nextui-org/react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";

export const ProductPriceForm = ({
  productOrderNumber,
  defaultPrice,
  placeholderPrice,
  sheetId,
}: {
  productOrderNumber: string;
  defaultPrice?: string;
  placeholderPrice?: string;
  sheetId: string;
}) => {
  const queryClient = useQueryClient();

  const form = useForm<{ price?: string }>({ defaultValues: { price: defaultPrice } });

  const { mutate } = useMutation({
    mutationFn: async (price?: string) => {
      const { error } = await supabase
        .from("orders")
        .update({ productPrice: price })
        .eq("productOrderNumber", productOrderNumber);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success(`구입 가격을 등록하였습니다. [${productOrderNumber}]`);
    },
    onError: () => {
      toast.error(`구입 가격 등록에 실패하였습니다. [${productOrderNumber}]`);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["sheet", sheetId] });
    },
  });

  return (
    <form className="flex gap-2" onSubmit={form.handleSubmit(({ price }) => mutate(price))}>
      <Input
        type="number"
        size="sm"
        placeholder={placeholderPrice}
        endContent={<span className="text-xs">¥</span>}
        className="w-[90px]"
        {...form.register("price")}
      />
    </form>
  );
};
