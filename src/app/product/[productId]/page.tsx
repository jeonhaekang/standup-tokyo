// "use client";

import { getProduct } from "@/apis/product";
import { notFound } from "next/navigation";

export default async function productDetail({ params: { productId } }: { params: { productId: string } }) {
  try {
    const product = await getProduct(productId);
  } catch (error) {
    notFound();
  }

  //   const { data: product, isLoading } = useQuery({
  //     queryKey: ["productDetail", itemId],
  //     queryFn: () => getProduct(itemId),
  //   });

  return <div>ddd</div>;
}
