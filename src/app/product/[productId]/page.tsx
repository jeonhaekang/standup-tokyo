import { createSupabaseServerClient } from "@/configs/supabase-server";
import { isStandupAdmin } from "@/configs/standup-access";
import { redirect, notFound } from "next/navigation";
import { Content } from "./content";

export const revalidate = 0;

export default async function ProductDetail({ params }: { params: Promise<{ productId: string }> }) {
  const { productId } = await params;
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!isStandupAdmin(user)) redirect("/login");
  const { data: product, error } = await supabase.from("products").select("*").eq("id", Number(productId)).single();
  if (error || !product) notFound();
  return <Content product={product} />;
}
