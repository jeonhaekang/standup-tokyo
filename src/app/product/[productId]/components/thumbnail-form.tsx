import { downloadImages } from "@/apis/product";
import { AspectImage } from "@/components/AspectImage";
import { Button } from "@nextui-org/react";
import { useProduct } from "../content";

export const ThumbnailForm = () => {
  const {
    product: { title, translatedTitle, images },
  } = useProduct();

  return (
    <div className="flex flex-col gap-4">
      <div>
        <Button
          variant="flat"
          color="primary"
          onClick={async () => {
            const result = await downloadImages({
              urls: images.map((image) => image.url),
              fileName: translatedTitle ?? title,
            });

            console.log(result);
          }}
        >
          이미지 다운
        </Button>
      </div>

      <div className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-4">
        {images.map(({ url, id }) => (
          <AspectImage key={id} src={url} alt="product-image" />
        ))}
      </div>
    </div>
  );
};
