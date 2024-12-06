"use client";

import { useSearchParamsURL } from "@/hooks/useSearchParamsURL";
import { Button, Input, Select, SelectItem } from "@nextui-org/react";
import { useForm } from "react-hook-form";

export const SearchForm = () => {
  const [searchParams, updateSearchParams] = useSearchParamsURL(["keyword", "uploaded"]);

  const form = useForm<{ keyword: string; uploaded: string }>({
    defaultValues: {
      keyword: (searchParams.keyword as string) || "",
      uploaded: (searchParams.uploaded as string) || "",
    },
  });

  const { register, handleSubmit, setValue, watch } = form;

  const uploaded = watch("uploaded");

  const handleSearch = handleSubmit((data) => {
    updateSearchParams({ keyword: data.keyword, uploaded: data.uploaded });
  });

  return (
    <form className="h-full flex gap-2 items-center" onSubmit={handleSearch}>
      <Select
        variant="flat"
        size="sm"
        className="w-[300px]"
        selectedKeys={[uploaded]}
        onChange={({ target: { value } }) => setValue("uploaded", value as string)}
      >
        <SelectItem key="">모든 업로드</SelectItem>
        <SelectItem key="true">업로드</SelectItem>
        <SelectItem key="false">미업로드</SelectItem>
      </Select>

      <Input size="sm" placeholder="검색어를 입력해주세요." className="w-[300px]" {...register("keyword")} />

      <Button type="submit" size="sm" variant="flat" color="primary">
        필터 검색
      </Button>
    </form>
  );
};
