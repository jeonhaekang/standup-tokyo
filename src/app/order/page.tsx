"use client";

import { Wrapper } from "@/components/Wrapper";
import { supabase } from "@/configs/supabase";
import { NaverOrderSheet, OrderTable } from "@/types/common";
import {
  Button,
  Input,
  Spinner,
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableHeader,
  TableRow,
} from "@nextui-org/react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { decrypt } from "officecrypto-tool";
import { Key, useCallback } from "react";
import { NonUndefined, useForm } from "react-hook-form";
import { BiConfused } from "react-icons/bi";
import { toast } from "react-toastify";
import * as XLSX from "xlsx";

const naverExcelData = {
  주문번호: "orderNumber",
  상품주문번호: "productOrderNumber",
  상품번호: "productNumber",
  상품명: "productName",
  옵션정보: "optionInfo",
  "최종 상품별 총 주문금액": "totalOrderAmount",
  수량: "quantity",
  정산예정금액: "settlementAmount",
  구매자명: "buyerName",
  구매자연락처: "buyerContact",
  "배송비 합계": "totalShippingCost",
  "배송비 묶음번호": "shippingBundleNumber",
  수취인명: "recipientName",
  수취인연락처1: "recipientContact",
  통합배송지: "deliveryAddress",
  주문일시: "orderDate",
  개인통관고유부호: "customsNumber",
} as const;

const excelToJson = async (file: File) => {
  const arrayBuffer = await new Promise<ArrayBuffer>((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      if (e.target && e.target.result) {
        resolve(e.target.result as ArrayBuffer);
      } else {
        reject(new Error("파일 읽기 실패"));
      }
    };

    reader.onerror = () => {
      reject(new Error("FileReader 오류"));
    };

    reader.readAsArrayBuffer(file);
  });

  const buffer = Buffer.from(arrayBuffer);

  const decryptedData = await decrypt(buffer, { password: "5525" });

  const workbook = XLSX.read(decryptedData, { type: "buffer" });

  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];

  // 시트 데이터를 순회하며 조건에 맞는 행을 찾음
  const range = XLSX.utils.decode_range(sheet["!ref"]!);

  let startRow = range.s.r; // 시작 행
  const endRow = range.e.r; // 끝 행

  for (let row = startRow; row <= endRow; row++) {
    const cellAddress = XLSX.utils.encode_cell({ r: row, c: 0 }); // A열의 셀 주소
    const cellValue = sheet[cellAddress]?.v; // 셀 값

    if (cellValue === "상품주문번호") {
      startRow = row; // 찾은 행을 시작 행으로 설정
      break;
    }
  }

  // 새 범위 설정
  range.s.r = startRow;
  sheet["!ref"] = XLSX.utils.encode_range(range);

  const jsonData = XLSX.utils.sheet_to_json(sheet);

  return jsonData as NaverOrderSheet[];
};

const excelDateToJSDate = (excelDate: number): Date => {
  // Excel 기준 시작 날짜 (1900년 1월 1일)
  const excelEpoch = new Date(1899, 11, 30); // 1900년 1월 1일은 0이 아님
  // 밀리초로 변환
  return new Date(excelEpoch.getTime() + excelDate * 24 * 60 * 60 * 1000);
};

export default function Order() {
  const naverUploadForm = useForm<{ file: FileList }>();

  const excelToData = async (file: File) => {
    const json = await excelToJson(file);

    console.log(json);

    const result = json.map((item) => {
      const mappedItem: Record<string, string | number | Date> = {};
      for (const [key, value] of Object.entries(naverExcelData)) {
        let itemValue: string | number | Date = item[key as keyof NaverOrderSheet];

        // "주문일시" 값을 확인하고 Date로 변환
        if (key === "주문일시" && typeof itemValue === "number") {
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
    onSuccess: () => {},
    onError: (error) => {
      if (error instanceof Error && error.message === "The password is incorrect") {
        toast.error("비밀번호가 일치하지 않습니다.");
      } else {
        toast.error("미연동 상품이 존재할 가능성이 있습니다.");
      }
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

  return (
    <Wrapper title="주문 관리" className="p-4">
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

        <Button isLoading={isLoading} type="submit" color="primary" variant="flat" className="mt-2">
          엑셀 업로드
        </Button>
      </form>

      <Table
        aria-label="product-table"
        removeWrapper
        isHeaderSticky
        classNames={{
          base: "max-h-[calc(100vh-205px)] overflow-x-scroll",
        }}
        className="mt-4"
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
