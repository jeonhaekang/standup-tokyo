import { Button, ButtonProps, Input, InputProps } from "@nextui-org/react";
import { PropsWithChildren, useRef } from "react";

export const FileUploadButton = ({
  children,
  inputProps,
  buttonProps,
}: PropsWithChildren<{ inputProps?: InputProps; buttonProps?: ButtonProps }>) => {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <label>
      <Input {...inputProps} type="file" ref={inputRef} className="hidden" />

      <Button
        color="primary"
        variant="flat"
        size="sm"
        {...buttonProps}
        onPress={() => {
          console.log(inputRef.current);

          inputRef.current?.click();
        }}
      >
        {children}
      </Button>
    </label>
  );
};
