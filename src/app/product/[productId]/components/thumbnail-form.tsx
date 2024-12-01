import { AspectImage } from "@/components/AspectImage";
import { removeValueInArray } from "@/utils/common";
import { BiSolidBookmarkStar } from "react-icons/bi";
import { useProduct } from "../content";

export const ThumbnailForm = () => {
  const {
    product: { mainImage, subImages },
    form,
  } = useProduct();

  const handleChangeMainImage = (imageUrl: string) => {
    form.setValue("mainImage", imageUrl);
    form.setValue("subImages", [mainImage, ...removeValueInArray(subImages?.split("\n") ?? [], imageUrl)].join("\n"));
  };

  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-4">
      <div className="relative">
        <div className="absolute top-2 right-2 z-40 bg-blue-300/50 p-1.5 rounded-lg text-blue-500/80">
          <BiSolidBookmarkStar />
        </div>

        <AspectImage src={mainImage} alt="product-image" />
      </div>

      {subImages?.split("\n").map((url) => (
        <button key={url} onClick={() => handleChangeMainImage(url)}>
          <AspectImage src={url} alt="product-image" />
        </button>
      ))}
    </div>
  );
};
