import { supabase } from "@/configs/supabase";
import { Button, Input } from "@nextui-org/react";
import { useQuery } from "@tanstack/react-query";
import debounce from "lodash.debounce"; // 디바운스 유틸리티
import { ChangeEvent, useMemo, useState } from "react";

export const SearchHscode = ({ onPress }: { onPress: ({ code, name }: { code: string; name: string }) => void }) => {
  const [keyword, setKeyword] = useState("");

  // 디바운스된 키워드 상태 업데이트 함수
  const debouncedSetKeyword = useMemo(
    () => debounce((value) => setKeyword(value), 300), // 300ms 디바운스
    []
  );

  // Supabase에서 검색
  const { data: hscodes = [] } = useQuery(
    ["hscodes", keyword],
    async () => {
      const { data, error } = await supabase
        .from("hscode")
        .select("*")
        .or(`nameKr.ilike.%${keyword}%,nameEn.ilike.%${keyword}%,keyword.ilike.%${keyword}%`);

      if (error) throw error;
      return data;
    },
    { enabled: keyword.trim() !== "" }
  );

  // 검색어 변경 핸들러
  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { value } = e.target;
    debouncedSetKeyword(value);
  };

  return (
    <div className="flex flex-col gap-2">
      <Input
        label="HSCODE 검색"
        labelPlacement="outside"
        placeholder="검색어를 입력해주세요."
        onChange={handleInputChange}
      />

      <div className="">
        {hscodes.map(({ code, nameKr, nameEn }, index) => (
          <Button size="sm" key={index} variant="light" onPress={() => onPress({ code, name: nameEn })}>
            {code} {nameKr} {nameEn}
          </Button>
        ))}
      </div>
    </div>
  );
};
