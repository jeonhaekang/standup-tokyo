import { Button } from "@nextui-org/react";
import { BiSolidSave } from "react-icons/bi";
import { useProduct } from "../content";

export const SaveButton = () => {
  const {
    productMutate: { isLoading },
  } = useProduct();

  return (
    <Button
      type="submit"
      className="fixed bottom-12 right-12"
      variant="shadow"
      color="primary"
      isLoading={isLoading}
      endContent={<BiSolidSave size={16} />}
    >
      저장하기
    </Button>
  );
};
