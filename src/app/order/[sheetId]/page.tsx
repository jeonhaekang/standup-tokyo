"use client";

import { Wrapper } from "@/components/Wrapper";
import { supabase } from "@/configs/supabase";
import { useQuery } from "@tanstack/react-query";

export default function Sheet({ params: { sheetId } }: { params: { sheetId: string } }) {
  const { data: items } = useQuery({
    queryKey: ["sheet", sheetId],
    queryFn: async () => {
      const { data, error } = await supabase.from("orderSheetItems").select("*").eq("sheetId", sheetId);
      if (error) throw error;

      return data;
    },
  });

  console.log(items);

  return (
    <Wrapper title="주문 시트" className="flex flex-col gap-4">
      ddd
    </Wrapper>
  );
}
