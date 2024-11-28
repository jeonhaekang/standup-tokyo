import { supabase } from "@/configs/supabase";

const productQuery = "*, options:productOptions(*), images:productImages(*)";

export const getAllProduct = async () => {
  const { data, error } = await supabase
    .from("products")
    .select("*, options:productOptions(*), images:productImages(*)");

  if (error) throw error;

  return data;
};

export const getProduct = async (productId: string | number) => {
  const { data, error } = await supabase.from("products").select(productQuery).eq("id", productId).single();
  if (error) throw error;

  return data;
};

export const deleteOption = async (optionId: number) => {
  const { error } = await supabase.from("productOptions").delete().eq("id", optionId);
  if (error) throw error;
};
