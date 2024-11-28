import { supabase } from "@/configs/supabase";
import { OptionTable } from "@/types/common";

const productQuery = "*, options:productOptions(id, name, group, translatedName), images:productImages(*)";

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

export const insertOption = async (data: OptionTable["Insert"]) => {
  const { error } = await supabase.from("productOptions").insert(data);
  if (error) throw error;
};
