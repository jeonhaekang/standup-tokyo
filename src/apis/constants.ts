import "server-only";
import { createSupabaseServerClient } from "@/configs/supabase-server";
import { isStandupAdmin } from "@/configs/standup-access";

export type StandupConstants = {
  rate: string;
  margin: string;
  deliveryPrice: string;
  naverCharge: string;
  naverShippingCharge: string;
};

export const getConstants = async (): Promise<StandupConstants> => {
  const values: StandupConstants = {
    rate: "",
    margin: "",
    deliveryPrice: "",
    naverCharge: "",
    naverShippingCharge: "",
  };
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!isStandupAdmin(user)) return values;
  const { data, error } = await supabase.from("constants").select("*").in("name", Object.keys(values));
  if (error) throw error;
  for (const item of data) {
    if (Object.prototype.hasOwnProperty.call(values, item.name)) {
      values[item.name as keyof StandupConstants] = item.value;
    }
  }
  return values;
};
