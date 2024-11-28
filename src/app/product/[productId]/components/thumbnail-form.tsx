import { AspectImage } from "@/components/AspectImage";
import { useProduct } from "../content";

export const ThumbnailForm = () => {
  const {
    product: { images },
  } = useProduct();

  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-4">
      {images.map(({ url, id }) => (
        <AspectImage key={id} src={url} alt="product-image" />
      ))}
    </div>
  );
};
