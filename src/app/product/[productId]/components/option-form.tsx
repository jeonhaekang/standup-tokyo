import { deleteOption, insertOption } from "@/apis/product";
import { Button, Card, CardBody, Chip, Divider, Input, Radio, RadioGroup } from "@nextui-org/react";
import { useMutation } from "@tanstack/react-query";
import { Controller, useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { useProduct } from "../content";

interface OptionForm {
  group: string;
  name: string;
}

export const OptionForm = () => {
  const {
    product: { id, options },
    // invalidateProduct,
  } = useProduct();

  const { control, register, handleSubmit, setValue, watch } = useForm<OptionForm>();

  const groupedOptions = options.reduce((acc, option) => {
    const { group } = option;
    acc[group] = [...(acc[group] ?? []), option];

    return acc;
  }, {} as Record<string, typeof options>);

  const { mutate: deleteOptionMutate } = useMutation({
    mutationFn: deleteOption,
    onSuccess: () => toast("옵션을 삭제하였습니다.", { type: "success" }),
    onError: () => toast("옵션 삭제에 실패하였습니다.", { type: "error" }),
    // onSettled: invalidateProduct,
  });

  const { mutate: insertOptionMutate } = useMutation({
    mutationFn: insertOption,
    onSuccess: () => toast("옵션을 추가하였습니다.", { type: "success" }),
    onError: () => toast("옵션 추가에 실패하였습니다.", { type: "error" }),
    // onSettled: invalidateProduct,
  });

  return (
    <div className="flex flex-col gap-8">
      <form
        className="flex flex-col gap-6"
        onSubmit={handleSubmit((option) => insertOptionMutate({ ...option, productId: id }))}
      >
        <Controller
          name="group"
          control={control}
          render={({ field }) => (
            <RadioGroup
              {...field}
              size="sm"
              label="그룹"
              description="등록할 옵션을 선택해주세요."
              orientation="horizontal"
              isRequired
              classNames={{ label: "text-sm text-black" }}
            >
              {Object.keys(groupedOptions).map((name) => (
                <Radio key={name} value={name}>
                  {name}
                </Radio>
              ))}
            </RadioGroup>
          )}
          rules={{ required: true }}
        />

        <Input
          label="옵션명"
          placeholder="옵션명을 입력해주세요."
          labelPlacement="outside"
          isRequired
          {...register("name", { required: true })}
        />

        <div>
          <Button type="submit" color="primary" variant="flat">
            등록
          </Button>
        </div>
      </form>

      <Divider />

      {Object.entries(groupedOptions).map(([group, options]) => (
        <div key={group} className="flex flex-col gap-2">
          <h3>{group}</h3>

          <Card>
            <CardBody>
              <div className="flex flex-wrap gap-2">
                {options.map(({ id, name, price }) => (
                  <Chip key={id} color="primary" variant="flat" onClose={() => deleteOptionMutate(id)}>
                    {name} {price > 0 && price}
                  </Chip>
                ))}
              </div>
            </CardBody>
          </Card>
        </div>
      ))}
    </div>
  );
};
