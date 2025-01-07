import { supabase } from "@/configs/supabase";

export const getConstants = async () => {
  const { data: constants, error: constantsError } = await supabase
    .from("constants")
    .select("*")
    .in("name", ["rate", "margin", "deliveryPrice", "naverCharge", "naverShippingCharge"]);

  if (constantsError) throw constantsError;

  const constantsMap = constants.reduce((acc, item) => {
    acc[item.name] = item.value;
    return acc;
  }, {} as Record<string, string>) as {
    rate: string;
    margin: string;
    deliveryPrice: string;
    naverCharge: string;
    naverShippingCharge: string;
  };

  return constantsMap;
};
