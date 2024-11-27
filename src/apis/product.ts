import { supabase } from "@/configs/supabase";

const productQuery = "*, descriptions:productDescriptions(*), options:productOptions(*), images:productImages(*)";

export const getAllProduct = async () => {
  const { data, error } = await supabase
    .from("products")
    .select("*, descriptions:productDescriptions(*), options:productOptions(*), images:productImages(*)");

  if (error) throw error;

  return data;
};

export const getProduct = async (productId: string | number) => {
  const { data, error } = await supabase.from("products").select(productQuery).eq("id", productId).single();
  if (error) throw error;

  return data;
};
