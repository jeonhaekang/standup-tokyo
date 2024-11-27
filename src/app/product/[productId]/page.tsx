import { notFound } from "next/navigation";

export default async function productDetail({ params: { productId } }: { params: { productId: string } }) {
  try {
    // const product = await getProduct(productId);

    // return <Content product={product} />;
    return <div>ddd</div>;
  } catch (error) {
    console.log(error);

    notFound();
  }
}
