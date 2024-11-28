import Image from "next/image";
import { ComponentProps } from "react";

export const AspectImage = (props: ComponentProps<typeof Image>) => {
  return (
    <div className="relative w-full h-0 pb-[100%] overflow-hidden rounded-md shadow-sm border">
      <Image
        {...props}
        className="object-contain"
        fill
        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        priority
      />
    </div>
  );
};
