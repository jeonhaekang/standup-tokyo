import { useSearchParamsURL } from "@/hooks/useSearchParamsURL";
import { Button, Input } from "@nextui-org/react";
import { useForm } from "react-hook-form";

export const SearchForm = () => {
  const [searchParams, updateSearchParams] = useSearchParamsURL(["keyword"]);

  const form = useForm<{ keyword: string }>({ defaultValues: { keyword: searchParams.keyword as string } });

  return (
    <form
      className="h-full flex gap-2 items-center"
      onSubmit={form.handleSubmit(({ keyword }) => updateSearchParams("keyword", keyword))}
    >
      <Input size="sm" {...form.register("keyword")} />
      <Button size="sm" variant="flat" color="primary">
        검색
      </Button>
    </form>
  );
};
