import { getProduct, updateProduct } from "@/apis/product";
import { Button } from "@nextui-org/react";
import { useMutation } from "@tanstack/react-query";
import { FormHTMLAttributes, PropsWithChildren } from "react";
import { BiSolidSave } from "react-icons/bi";
import { toast } from "react-toastify";
import { useProduct } from "../content";

type Product = Awaited<ReturnType<typeof getProduct>>;

export const ContainerForm = ({ children, ...props }: PropsWithChildren<FormHTMLAttributes<HTMLFormElement>>) => {
  const { form } = useProduct();

  const { mutate: updateProductMutate, isLoading } = useMutation({
    mutationFn: (product: Product) => updateProduct({ id: product.id, product }),
    onSuccess: () => toast("상품을 저장하였습니다.", { type: "success" }),
    onError: () => toast("상품을 저장하는데 실패하였습니다..", { type: "error" }),
  });

  return (
    <form
      {...props}
      onSubmit={form.handleSubmit(
        (product) => {
          updateProductMutate(product);
        },
        (errors) => {
          toast(Object.values(errors)[0].message, { type: "warning" });
        }
      )}
    >
      {children}

      <Button
        type="submit"
        className="fixed bottom-12 right-12 z-[9999]"
        variant="shadow"
        color="primary"
        isLoading={isLoading}
        endContent={<BiSolidSave size={16} />}
      >
        저장하기
      </Button>
    </form>
  );
};
