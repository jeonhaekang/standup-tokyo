import { getProduct } from "@/apis/product";
import { notFound } from "next/navigation";
import { Content } from "./content";

export const revalidate = 0;

export default async function productDetail({ params: { productId } }: { params: { productId: string } }) {
  try {
    const product = await getProduct(Number(productId));

    return <Content product={product} />;
  } catch (error) {
    console.log(error);

    notFound();
  }
}
