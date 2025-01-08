"use client";

import { Wrapper } from "@/components/Wrapper";
import { supabase } from "@/configs/supabase";
import { Chip, Spinner, Table, TableBody, TableCell, TableColumn, TableHeader, TableRow } from "@nextui-org/react";
import { useQuery } from "@tanstack/react-query";
import dayjs from "dayjs";
import { useRouter } from "next/navigation";
import { Key, useCallback } from "react";
import { NonUndefined } from "react-hook-form";
import { BiConfused } from "react-icons/bi";

export default function Order() {
  const router = useRouter();

  const { data: orderSheets, isLoading } = useQuery({
    queryKey: ["orderSheet"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("orderSheets")
        .select("*, items:orderSheetItems(...orders(*))")
        .order("id", { ascending: false });
      if (error) throw error;

      return data;
    },
  });

  const renderCell = useCallback((item: NonUndefined<typeof orderSheets>[number], columnKey: Key) => {
    const cellValue = item[columnKey as keyof typeof item];

    switch (columnKey) {
      case "createdAt":
        return <p>{dayjs(item.createdAt).format("YYYY-MM-DD. HH:mm")}</p>;

      case "isShipmentComplete":
        return (
          <p>
            {item.items.filter(({ isShipmentComplete }) => !isShipmentComplete).length > 0 ? (
              <Chip size="sm" color="danger" variant="flat">
                미출고
              </Chip>
            ) : (
              <Chip size="sm" color="success" variant="flat">
                출고 완료
              </Chip>
            )}
          </p>
        );

      default:
        return cellValue as string;
    }
  }, []);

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
            { key: "isShipmentComplete", label: "출고 완료" },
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
            <TableRow key={items.id} className="cursor-pointer">
              {(columnKey) => <TableCell>{renderCell(items, columnKey)}</TableCell>}
            </TableRow>
          )}
        </TableBody>
      </Table>
    </Wrapper>
  );
}
