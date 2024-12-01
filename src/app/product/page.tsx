"use client";

import { convertImageToJpg, deleteProduct, getAllProduct } from "@/apis/product";
import { Wrapper } from "@/components/Wrapper";
import { getFileExtension } from "@/utils/common";
import { setCellValues } from "@/utils/excel";
import {
  Button,
  Image,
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
import clsx from "clsx";
import dayjs from "dayjs";
import { saveAs } from "file-saver";
import JSZip from "jszip";
import Link from "next/link";
import { Key, useCallback, useState } from "react";
import { NonUndefined } from "react-hook-form";
import { BiSolidTrashAlt } from "react-icons/bi";
import { toast } from "react-toastify";
import * as XLSX from "xlsx";

const requiredKeys = [
  "categoryCode",
  "status",
  "title",
  "price",
  "taxStatus",
  "optionStatus",
  "optionName",
  "optionValues",
  "mainImage",
  "description",
  "brand",
  "originCode",
  "importCompany",
  "deliveryType",
  "deliveryCode",
  "deliveryOption",
  "deliveryPrice",
  "deliveryPaymentType",
  "deliveryReturnPrice",
  "deliveryExchangePrice",
  "AsPhone",
  "AsDescription",
] as const;

const columnWidths = {
  id: "w-16",
  images: "w-20",
  price: "w-24",
  createdAt: "w-40",
  url: "w-20",
  actions: "w-20",
} as const;

export default function Product() {
  const queryClient = useQueryClient();

  const [selectedKeys, setSelectedKeys] = useState<Selection>(new Set());

  const { data: products, isLoading } = useQuery({
    queryKey: ["products"],
    queryFn: () => getAllProduct(),
  });

  const { mutate: deleteProductMutate } = useMutation({
    mutationFn: deleteProduct,
    onSuccess: () => toast("상품을 삭제하였습니다.", { type: "success" }),
    onError: () => toast("상품을 삭제하는데 실패하였습니다.", { type: "error" }),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
    },
  });

  const exportNaverProduct = async () => {
    if (!products) return;

    const selectedProductId =
      selectedKeys === "all" ? products?.map((product) => String(product.id)) : [...selectedKeys];

    if (selectedProductId?.length === 0) {
      return toast("상품을 선택해주세요.", { type: "error" });
    }

    const getImageFileName = (url: string) => {
      const fileExtension = getFileExtension(url);
      return `${url.split("/")[url.split("/").length - 1].replace(fileExtension, "")}.jpg`;
    };

    const _selectedProduct = products.filter((product) => selectedProductId.includes(String(product.id)));

    try {
      _selectedProduct.forEach((product) => {
        requiredKeys.forEach((key) => {
          if (!product[key]) {
            throw new Error(`입력되지 않은 정보가 있습니다.\n${product.title ?? product.originTitle}`);
          }
        });
      });

      // 이미지 다운로드 처리
      const zip = new JSZip();
      const imgFolder = zip.folder("images") as JSZip;

      const mainImageUrls = _selectedProduct.map((product) => product.mainImage);
      const subImageUrls = _selectedProduct.flatMap((product) => product.subImages?.split("\n") ?? []);

      const imageUrls = [...mainImageUrls, ...subImageUrls];

      const downloadPromises = imageUrls.map(async (url) => {
        const response = await fetch(url);

        const blob = await response.blob();
        const jpgBlob = await convertImageToJpg(blob);

        imgFolder.file(getImageFileName(url), jpgBlob);
      });

      await Promise.all(downloadPromises);

      // 엑셀 데이터 로드
      const response = await fetch("/templates/naver_template.xlsx");
      const arrayBuffer = await response.arrayBuffer();

      const workbook = XLSX.read(arrayBuffer, { type: "array" });
      const sheetName = workbook.SheetNames[0];
      const workSheet = workbook.Sheets[sheetName];

      // 데이터 추가
      _selectedProduct.forEach((product, index) => {
        const r = index + 2;

        const subImageNames =
          product.subImages
            ?.split("\n")
            .map((url) => getImageFileName(url))
            .join("\n") ?? "";

        const imageToTag = [product.mainImage, ...(product.subImages?.split("\n") ?? [])]
          .map(
            (url) => `
          <div class="se-drop-indicator se-section-align-center" data-direction="top" data-compid>
            <img src="${url}" class="se-image-resource"/>
          </div>`
          )
          .join("");

        setCellValues(workSheet, [
          { r, c: 1, value: product.categoryCode },
          { r, c: 2, value: product.title },
          { r, c: 3, value: product.status },
          { r, c: 4, value: product.price },
          { r, c: 5, value: product.taxStatus },
          { r, c: 6, value: product.inventoryCount ?? "" },
          { r, c: 7, value: product.optionStatus },
          { r, c: 8, value: product.optionName },
          { r, c: 9, value: product.optionValues },
          { r, c: 11, value: product.optionInventoryCount },
          { r, c: 17, value: getImageFileName(product.mainImage) },
          { r, c: 18, value: subImageNames },
          {
            r,
            c: 19,
            value: `
          <div style="text-align:center; font-size:16px;">
            <div>${imageToTag}</div>
            <div style="margin-top:100px">${product.description}</div>
            <div style="margin-top:200px">
              <div class="se-drop-indicator se-section-align-center" data-direction="top" data-compid>
                <img src="https://chpkevscjwfpjwanpmow.supabase.co/storage/v1/object/public/product/images/information.png" class="se-image-resource"/>
              </div>
            </div>
          </div>`,
          },
          { r, c: 20, value: product.brand },
          { r, c: 24, value: product.originCode },
          { r, c: 25, value: product.importCompany },
          { r, c: 30, value: product.deliveryType },
          { r, c: 31, value: product.deliveryCode },
          { r, c: 32, value: product.deliveryOption },
          { r, c: 33, value: product.deliveryPrice },
          { r, c: 34, value: product.deliveryPaymentType },
          { r, c: 41, value: product.deliveryReturnPrice },
          { r, c: 42, value: product.deliveryExchangePrice },
          { r, c: 51, value: product.AsPhone },
          { r, c: 52, value: product.AsDescription },
        ]);
      });

      // 이미지 다운로드

      // 엑셀 다운로드
      const excelBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
      const blob = new Blob([excelBuffer], { type: "application/octet-stream" });

      zip.file("data.xlsx", blob);
      const zipBlob = await zip.generateAsync({ type: "blob" });

      saveAs(zipBlob, "products.zip");
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "알 수 없는 오류가 발생했습니다.";
      toast(errorMessage, { type: "error" });
    }
  };

  const renderCell = useCallback(
    (item: NonUndefined<typeof products>[number], columnKey: Key) => {
      const cellValue = item[columnKey as keyof typeof item];

      const { mainImage, title, originTitle, optionValues } = item;

      switch (columnKey) {
        case "images":
          return (
            <Image src={mainImage} alt="product_image" className="object-contain min-w-14 max-w-14 min-h-14 max-h-14" />
          );

        case "title":
          return (
            <Link href={`product/${item.id}`} className="flex flex-col gap-1">
              <p className="text-xs text-gray-500">{item.source}</p>
              <p className="truncate">{title ?? originTitle}</p>

              {optionValues && (
                <div className="flex gap-2 flex-wrap text-xs text-gray-500">
                  {optionValues.split(",").slice(0, 3).join(" / ")}
                  {optionValues.split(",").length > 3 && <span>+{optionValues.split(",").length - 3}</span>}
                </div>
              )}
            </Link>
          );

        case "price":
          return Number(item.price).toLocaleString();

        case "createdAt":
          return dayjs(item.createdAt).format("YYYY. MM. DD. HH:mm");

        case "url":
          return (
            <Link href={item.originUrl} target="_blank" className="text-blue-500 hover:underline">
              이동
            </Link>
          );

        case "actions":
          return (
            <BiSolidTrashAlt
              className="cursor-pointe text-gray-600 hover:text-red-600"
              onClick={() => {
                if (confirm("정말로 삭제하시겠습니까?")) deleteProductMutate(item.id);
              }}
            />
          );

        default:
          return cellValue as string;
      }
    },
    [deleteProductMutate]
  );

  return (
    <Wrapper title="상품 관리">
      <Table
        aria-label="product-table"
        removeWrapper
        isHeaderSticky
        selectionMode="multiple"
        selectedKeys={selectedKeys}
        onSelectionChange={setSelectedKeys}
        classNames={{
          base: "max-h-[calc(100vh-65px)] overflow-y-auto",
          th: "first:w-[50px] first:rounded-none last:rounded-none",
        }}
      >
        <TableHeader
          columns={[
            { key: "id", label: "인덱스" },
            { key: "images", label: "썸네일" },
            { key: "title", label: "제목" },
            { key: "price", label: "가격(円)" },
            { key: "createdAt", label: "생성일" },
            { key: "url", label: "링크" },
            { key: "actions", label: "동작" },
          ]}
        >
          {(column) => (
            <TableColumn key={column.key} className={clsx([columnWidths[column.key as keyof typeof columnWidths]])}>
              {column.label}
            </TableColumn>
          )}
        </TableHeader>

        <TableBody items={products ?? []} isLoading={isLoading} loadingContent={<Spinner label="now loading..." />}>
          {(items) => (
            <TableRow key={items.id}>
              {(columnKey) => <TableCell className="p-4">{renderCell(items, columnKey)}</TableCell>}
            </TableRow>
          )}
        </TableBody>
      </Table>

      <Button className="fixed bottom-4 right-4" color="success" onClick={exportNaverProduct}>
        네이버 상품리스트 추출
      </Button>
    </Wrapper>
  );
}
