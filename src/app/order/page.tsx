"use client";

import { Wrapper } from "@/components/Wrapper";
import { supabase } from "@/configs/supabase";
import { Spinner, Table, TableBody, TableCell, TableColumn, TableHeader, TableRow } from "@nextui-org/react";
import { useQuery } from "@tanstack/react-query";
import dayjs from "dayjs";
import { useRouter } from "next/navigation";
import { BiConfused } from "react-icons/bi";

export default function Order() {
  const router = useRouter();

  const { data: orderSheets, isLoading } = useQuery({
    queryKey: ["orderSheet"],
    queryFn: async () => {
      const { data, error } = await supabase.from("orderSheets").select("*").order("id", { ascending: false });
      if (error) throw error;

      return data;
    },
  });

  return (
    <Wrapper title="주문 시트" className="flex flex-col gap-4">
      <Table
        aria-label="product-table"
        removeWrapper
        isHeaderSticky
        classNames={{
          base: "max-h-[calc(100vh-205px)] overflow-x-scroll",
          th: "first:w-[100px] first:rounded-none last:rounded-none",
        }}
        onRowAction={(id) => {
          router.push(`/order/${id}`);
        }}
      >
        <TableHeader
          columns={[
            { key: "id", label: "시트 번호" },
            { key: "createdAt", label: "생성일" },
          ]}
        >
          {(column) => (
            <TableColumn key={column.key} className=" overflow">
              {column.label}
            </TableColumn>
          )}
        </TableHeader>

        <TableBody
          items={orderSheets ?? []}
          isLoading={isLoading}
          loadingContent={<Spinner label="now loading..." />}
          emptyContent={
            <div className="flex flex-col items-center gap-4 justify-center mt-20">
              <BiConfused size={80} className="text-gray-200" />
              <p>검색 결과가 없습니다.</p>
            </div>
          }
        >
          {(items) => (
            <TableRow key={items.id}>
              <TableCell className="p-4">{items.id}</TableCell>
              <TableCell className="p-4">{dayjs(items.createdAt).format("YYYY-MM-DD. HH:mm")}</TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </Wrapper>
  );
}
