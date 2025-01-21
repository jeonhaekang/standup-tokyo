"use client";

import { Wrapper } from "@/components/Wrapper";
import { supabase } from "@/configs/supabase";
import { Chip, Spinner, Table, TableBody, TableCell, TableColumn, TableHeader, TableRow } from "@nextui-org/react";
import { useQuery } from "@tanstack/react-query";
import { Key, useCallback } from "react";
import { NonUndefined } from "react-hook-form";
import { BiConfused } from "react-icons/bi";

const columns = [
  { key: "id", label: "번호" },
  { key: "trackingNumber", label: "추적 번호" },
  { key: "used", label: "사용 여부" },
  { key: "orders", label: "주문 번호" },
];

export default function TrackingNumber() {
  const { data: trackingNumbers = [], isLoading } = useQuery({
    queryKey: ["trackingNumbers"],
    queryFn: async () => {
      const { data, error } = await supabase.from("trackingNumbers").select("*, orders(*)");
      if (error) throw error;

      return data;
    },
  });

  console.log(trackingNumbers);

  const renderCell = useCallback((item: NonUndefined<typeof trackingNumbers>[number], columnKey: Key) => {
    const cellValue = item[columnKey as keyof typeof item];

    switch (columnKey) {
      case "used":
        return item.used ? (
          <Chip size="sm" color="primary" variant="flat">
            사용됨
          </Chip>
        ) : (
          <Chip size="sm" color="warning" variant="flat">
            미사용
          </Chip>
        );

      case "orders":
        return [...new Set(item.orders.map((order) => order.orderNumber))].join(", ");

      default:
        return <p className="whitespace-nowrap">{(cellValue as string) ?? "-"}</p>;
    }
  }, []);

  return (
    <Wrapper title="송장 관리">
      <Table isStriped aria-label="tacking-number-table" removeWrapper>
        <TableHeader columns={columns}>
          {(column) => (
            <TableColumn key={column.key} className="overflow">
              {column.label}
            </TableColumn>
          )}
        </TableHeader>

        <TableBody
          items={trackingNumbers}
          isLoading={isLoading}
          loadingContent={<Spinner label="now loading..." />}
          emptyContent={
            <div className="flex flex-col items-center gap-4 justify-center mt-20">
              <BiConfused size={80} className="text-gray-200" />
              <p>검색 결과가 없습니다.</p>
            </div>
          }
        >
          {(item) => (
            <TableRow key={item.trackingNumber}>
              {(columnKey) => <TableCell className="p-4">{renderCell(item, columnKey)}</TableCell>}
            </TableRow>
          )}
        </TableBody>
      </Table>
    </Wrapper>
  );
}
