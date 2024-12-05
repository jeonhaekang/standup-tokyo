export const AspectImage = (props: { src: string; alt: string }) => {
  return (
    <div className="relative w-full h-0 pb-[100%] overflow-hidden rounded-md shadow-sm border">
      <img {...props} className="object-contain" />
    </div>
  );
};
