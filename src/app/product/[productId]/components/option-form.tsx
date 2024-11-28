import { OptionTable } from "@/types/common";
import { Button, Card, CardBody, Chip, Input } from "@nextui-org/react";
import { useState } from "react";
import { useProduct } from "../content";

interface OptionForm {
  group: string;
  name: string;
  price: number;
}

const OptionGroup = ({
  group,
  options,
}: {
  group: string;
  options: Omit<OptionTable["Row"], "createdAt" | "productId" | "price">[];
}) => {
  const { form, product } = useProduct();

  const [name, setName] = useState("");

  const addOption = () => {
    const id = product.options[product.options.length - 1].id + 1;

    form.setValue("options", [...product.options, { id, name, group, translatedName: null }]);
    setName("");
  };

  const deleteOption = (optionId: number) => {
    form.setValue(
      "options",
      product.options.filter((option) => option.id !== optionId)
    );
  };

  return (
    <Card>
      <CardBody>
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap gap-2">
            {options.map(({ id, name }) => (
              <Chip key={id} color="primary" variant="flat" onClose={() => deleteOption(id)}>
                {name}
              </Chip>
            ))}
          </div>

          <div className="flex gap-2">
            <Input size="sm" value={name} onChange={({ target: { value } }) => setName(value)} />

            <Button type="button" size="sm" variant="flat" color="primary" onPress={() => addOption()}>
              추가
            </Button>
          </div>
        </div>
      </CardBody>
    </Card>
  );
};

export const OptionForm = () => {
  const {
    product: { options },
  } = useProduct();

  const groupedOptions = options.reduce((acc, option) => {
    const { group } = option;
    acc[group] = [...(acc[group] ?? []), option];

    return acc;
  }, {} as Record<string, typeof options>);

  return (
    <div className="flex flex-col gap-8">
      {Object.entries(groupedOptions).map(([group, options]) => (
        <div key={group} className="flex flex-col gap-2">
          <h3>{group}</h3>

          <OptionGroup group={group} options={options} />
        </div>
      ))}
    </div>
  );
};
