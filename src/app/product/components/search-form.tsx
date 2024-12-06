import { useSearchParamsURL } from "@/hooks/useSearchParamsURL";
import { Button, Input, Select, SelectItem } from "@nextui-org/react";
import { useForm } from "react-hook-form";

export const SearchForm = () => {
  const [searchParams, updateSearchParams] = useSearchParamsURL(["keyword", "upload"]);

  const form = useForm<{ keyword: string; upload: string }>({
    defaultValues: {
      keyword: (searchParams.keyword as string) || "",
      upload: (searchParams.upload as string) || "",
    },
  });

  const { register, handleSubmit, setValue, watch } = form;

  const handleSearch = handleSubmit((data) => {
    updateSearchParams({ keyword: data.keyword, upload: data.upload });
  });

  return (
    <form className="h-full flex gap-2 items-center" onSubmit={handleSearch}>
      <Select
        variant="flat"
        size="sm"
        className="w-[300px]"
        selectedKeys={[watch("upload")]}
        onChange={({ target: { value } }) => setValue("upload", value as string)}
      >
        <SelectItem key="">모든 업로드</SelectItem>
        <SelectItem key="uploaded">업로드</SelectItem>
        <SelectItem key="not_uploaded">미업로드</SelectItem>
      </Select>

      <Input size="sm" placeholder="검색어를 입력해주세요." className="w-[300px]" {...register("keyword")} />

      <Button type="submit" size="sm" variant="flat" color="primary">
        필터 검색
      </Button>
    </form>
  );
};
