import { PropsWithChildren } from "react";

export const Wrapper = ({ children, className }: PropsWithChildren<{ title: string; className?: string }>) => {
  return (
    <>
      {/* <div className="sticky top-0 bg-white z-50">
        <h2 className=" text-2xl font-semibold p-4">{title}</h2>
        <Divider className="w-full" />
      </div> */}

      <div className={className}>{children}</div>
    </>
  );
};
