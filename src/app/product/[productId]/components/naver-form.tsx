import { NestingSelector } from "@/components/nesting-selector";

export const NaverForm = () => {
  return (
    <div>
      <NestingSelector
        selectedId={50002961}
        onChange={(value) => {
          console.log(value);
        }}
      />
    </div>
  );
};
