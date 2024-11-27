import { Image } from "@nextui-org/react";
import { useProduct } from "../content";

export const ThumbnailForm = () => {
  const {
    product: { images },
  } = useProduct();

  return (
    <div className="flex flex-wrap gap-4">
      {images.map((image) => (
        <Image
          key={image.id}
          src={image.url}
          width={200}
          height={200}
          className="object-contain"
          shadow="sm"
          alt="product-image"
        />
      ))}
    </div>
  );
};
