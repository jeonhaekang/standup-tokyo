import { supabase } from "@/configs/supabase";

export const getAllProduct = async () => {
  const { data, error } = await supabase
    .from("products")
    .select("*, descriptions:productDescriptions(*), options:productOptions(*), images:productImages(*)");

  if (error) throw error;

  return data;
};
