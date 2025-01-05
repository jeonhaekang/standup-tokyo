"use client";

import { Wrapper } from "@/components/Wrapper";
import { supabase } from "@/configs/supabase";
import { NaverOrderSheet, OrderTable } from "@/types/common";
import {
  Button,
  Divider,
  Input,
  Selection,
  Spinner,
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableHeader,
  TableRow,
} from "@nextui-org/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Key, useCallback, useMemo, useState } from "react";
import { NonUndefined, useForm } from "react-hook-form";
import { BiConfused } from "react-icons/bi";
import { toast } from "react-toastify";
import { excelDateToJSDate, excelToJson } from "./utils";

const naverExcelData = {
  주문번호: "orderNumber",
  상품주문번호: "productOrderNumber",
  상품번호: "productNumber",
  상품명: "productName",
  옵션정보: "optionInfo",
  "최종 상품별 총 주문금액": "totalOrderAmount",
  수량: "quantity",
  구매자명: "buyerName",
  구매자연락처: "buyerContact",
  "배송비 합계": "totalShippingCost",
  "배송비 묶음번호": "shippingBundleNumber",
  수취인명: "recipientName",
  수취인연락처1: "recipientContact",
  우편번호: "postalCode",
  통합배송지: "deliveryAddress",
  배송지: "deliveryAddress",
  주문일시: "orderDate",
  개인통관고유부호: "customsNumber",
  결제일: "paymentDate",
  배송메세지: "deliveryMessage",
} as const;

export default function OrderCreate() {
  const [selectedKeys, setSelectedKeys] = useState<Selection>(new Set());

  const queryClient = useQueryClient();
  const naverUploadForm = useForm<{ file: FileList }>();

  const excelToData = async (file: File) => {
    const json = await excelToJson(file);

    const result = json.map((item) => {
      const mappedItem: Record<string, string | number | Date> = {};
      for (const [key, value] of Object.entries(naverExcelData)) {
        let itemValue: string | number | Date = item[key as keyof NaverOrderSheet];

        // "주문일시" 값을 확인하고 Date로 변환
        if ((key === "결제일" || key === "주문일시") && typeof itemValue === "number") {
          itemValue = excelDateToJSDate(itemValue);
        }

        mappedItem[value] = itemValue;
      }
      return mappedItem;
    });

    return result;
  };

  const { data: orders, isLoading: isOrderLoading } = useQuery({
    queryKey: ["orders"],
    queryFn: async () => {
      const { data, error } = await supabase.from("orders").select("*");
      if (error) throw error;

      return data;
    },
  });

  const { mutate, isLoading } = useMutation({
    mutationFn: async (file: File) => {
      const json = (await excelToData(file)) as OrderTable["Row"][];

      const { error } = await supabase.from("orders").insert(json);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
    },
    onError: (error) => {
      if (error instanceof Error && error.message === "The password is incorrect") {
        toast.error("비밀번호가 일치하지 않습니다.");
      } else {
        toast.error("미연동 상품이 존재할 가능성이 있습니다.");
      }
    },
  });

  const { mutate: createSheetMutate } = useMutation({
    mutationFn: async () => {
      const { data: sheet, error: sheetError } = await supabase.from("orderSheets").insert({}).select("*").single();
      if (sheetError) throw sheetError;

      const { error: sheetItemError } = await supabase
        .from("orderSheetItems")
        .insert(selectedOrder.map((order) => ({ sheetId: sheet.id, itemId: order.productOrderNumber })));
      if (sheetItemError) throw sheetItemError;
    },
    onSuccess: () => {
      toast.success("시트 생성에 성공하였습니다.");
      setSelectedKeys(new Set());
    },
    onError: () => {
      toast.success("시트 생성에 실패하였습니다.");
    },
  });

  const renderCell = useCallback((item: NonUndefined<typeof orders>[number], columnKey: Key) => {
    const cellValue = item[columnKey as keyof typeof item];

    switch (columnKey) {
      case "price":
        return "a";

      default:
        return <p className="whitespace-nowrap">{cellValue}</p>;
    }
  }, []);

  const selectedOrder = useMemo(() => {
    if (!orders) return [];

    const selectedOrderId =
      selectedKeys === "all" ? orders?.map((order) => String(order.productOrderNumber)) : [...selectedKeys];

    const _selectedProduct = orders.filter((order) => selectedOrderId.includes(String(order.productOrderNumber)));

    return _selectedProduct;
  }, [orders, selectedKeys]);

  const handleCreateSheet = useCallback(() => {
    if (selectedOrder.length === 0) {
      return toast.warning("주문건을 선택해 주세요.");
    }

    createSheetMutate();
  }, [selectedOrder]);

  return (
    <Wrapper title="주문 관리" className="flex flex-col gap-4 p-4">
      <form
        onSubmit={naverUploadForm.handleSubmit(({ file }) => {
          if (file[0]) mutate(file[0]);
        })}
      >
        <Input
          isRequired
          label="네이버 주문 파일 업로드"
          labelPlacement="outside"
          type="file"
          className="max-w-[500px]"
          accept=".xls,.xlsx"
          {...naverUploadForm.register("file", { required: true })}
        />

        <Button isLoading={isLoading} size="sm" type="submit" color="primary" variant="flat" className="mt-2">
          엑셀 업로드
        </Button>
      </form>

      <Divider />

      <div>
        <Button size="sm" color="primary" variant="flat" onPress={handleCreateSheet}>
          픽업 시트 생성
        </Button>
      </div>

      <Table
        aria-label="product-table"
        removeWrapper
        isHeaderSticky
        selectionMode="multiple"
        selectedKeys={selectedKeys}
        onSelectionChange={setSelectedKeys}
        classNames={{
          base: "max-h-[calc(100vh-285px)] overflow-x-scroll",
        }}
      >
        <TableHeader
          columns={[
            { key: "orderNumber", label: "주문 번호" },
            { key: "productOrderNumber", label: "상품 주문 번호" },
            { key: "buyerName", label: "구매자" },
            { key: "productNumber", label: "상품 번호" },
            { key: "productName", label: "상품명" },
            { key: "optionInfo", label: "옵션" },
            { key: "recipientName", label: "수취인" },
            { key: "deliveryAddress", label: "주소" },
            { key: "customsNumber", label: "통관번호" },
          ]}
        >
          {(column) => (
            <TableColumn key={column.key} className=" overflow">
              {column.label}
            </TableColumn>
          )}
        </TableHeader>

        <TableBody
          items={orders ?? []}
          isLoading={isOrderLoading}
          loadingContent={<Spinner label="now loading..." />}
          emptyContent={
            <div className="flex flex-col items-center gap-4 justify-center mt-20">
              <BiConfused size={80} className="text-gray-200" />
              <p>검색 결과가 없습니다.</p>
            </div>
          }
        >
          {(items) => (
            <TableRow key={items.productOrderNumber}>
              {(columnKey) => <TableCell className="p-4">{renderCell(items, columnKey)}</TableCell>}
            </TableRow>
          )}
        </TableBody>
      </Table>
    </Wrapper>
  );
}
