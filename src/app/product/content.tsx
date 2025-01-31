"use client";

import {
  convertImageToJpg,
  deleteProduct,
  deleteProducts,
  getAllProduct,
  translateDescription,
  translateTitle,
  updateProducts,
} from "@/apis/product";
import { supabase } from "@/configs/supabase";
import { useImmutableState } from "@/hooks/useImmutableState";
import { useSearchParamsURL } from "@/hooks/useSearchParamsURL";
import { getFileExtension } from "@/utils/common";
import { setCellValues } from "@/utils/excel";
import {
  Button,
  Chip,
  Dropdown,
  DropdownItem,
  DropdownMenu,
  DropdownSection,
  DropdownTrigger,
  Image,
  Selection,
  Spinner,
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableHeader,
  TableRow,
  useDisclosure,
} from "@nextui-org/react";
import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import dayjs from "dayjs";
import { saveAs } from "file-saver";
import JSZip from "jszip";
import Link from "next/link";
import { Key, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { NonUndefined } from "react-hook-form";
import { BiConfused, BiDotsVerticalRounded } from "react-icons/bi";
import { toast } from "react-toastify";
import * as XLSX from "xlsx";
import { BatchProductUpdate } from "./components/batch-product-update";
import { SearchForm } from "./components/search-form";

const requiredKeys = [
  "categoryCode",
  "status",
  "title",
  "price",
  "taxStatus",
  "optionStatus",
  "mainImage",
  "brand",
  "originCode",
  "importCompany",
  "description",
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

const optionKeys = ["optionName", "optionValues", "optionInventoryCount"] as const;

const LIMIT = 50;

export const Content = () => {
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParamsURL(["keyword", "uploaded"]);

  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  const [selectedKeys, setSelectedKeys] = useState<Selection>(new Set());

  const [successTranslatedCount, setSuccessTranslatedCount] = useImmutableState<{
    state: "wait" | "processing" | "end";
    count: number;
  }>({ state: "wait", count: 0 });

  const batchProductUpdate = useDisclosure();

  const {
    data: infiniteProducts,
    isLoading,
    isFetchingNextPage,
    fetchNextPage,
    hasNextPage,
  } = useInfiniteQuery(
    ["products", searchParams.keyword, searchParams.uploaded],
    ({ pageParam = 1 }) =>
      getAllProduct({
        page: pageParam,
        limit: LIMIT,
        keyword: searchParams.keyword as string,
        uploaded: Boolean(searchParams.uploaded),
      }),
    {
      getNextPageParam: (lastPage, allPages) => (lastPage.length === LIMIT ? allPages.length + 1 : null),
    }
  );

  console.log(successTranslatedCount);

  useEffect(() => {
    if (successTranslatedCount.state === "processing") {
      toast.success(`${successTranslatedCount.count} / ${selectedProduct.length}`);
    } else if (successTranslatedCount.state === "end") {
      toast.success("번역이 완료되었습니다.");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [successTranslatedCount]);

  const products = useMemo(() => infiniteProducts?.pages.flatMap((page) => page) ?? [], [infiniteProducts?.pages]);

  const selectedProduct = useMemo(() => {
    if (!products) return [];

    const selectedProductId =
      selectedKeys === "all" ? products?.map((product) => String(product.id)) : [...selectedKeys];

    const _selectedProduct = products.filter((product) => selectedProductId.includes(String(product.id)));

    return _selectedProduct;
  }, [products, selectedKeys]);

  const { mutate: deleteProductMutate } = useMutation({
    mutationFn: deleteProduct,
    onSuccess: () => {
      toast("상품을 삭제하였습니다.", { type: "success" });
      setSelectedKeys(new Set());
    },
    onError: () => toast("상품을 삭제하는데 실패하였습니다.", { type: "error" }),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["products", searchParams.keyword, searchParams.uploaded] });
    },
  });

  const { mutate: deleteProductsMutate } = useMutation({
    mutationFn: deleteProducts,
    onSuccess: () => {
      toast("상품을 삭제하였습니다.", { type: "success" });
      setSelectedKeys(new Set());
    },
    onError: () => toast("상품을 삭제하는데 실패하였습니다.", { type: "error" }),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["products", searchParams.keyword, searchParams.uploaded] });
    },
  });

  const { mutate: updateUploadedMutate } = useMutation({
    mutationFn: async (value: boolean) => {
      await updateProducts({ ids: selectedProduct.map((product) => product.id), product: { uploaded: value } });
    },
    onSuccess: () => {
      toast("업로드 상태를 업데이트 하였습니다.", { type: "success" });
      setSelectedKeys(new Set());
    },
    onError: () => toast("업로드 상태 업데이트에 실패하였습니다.", { type: "error" }),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["products", searchParams.keyword, searchParams.uploaded] });
    },
  });

  const { mutate: translateMutate } = useMutation({
    mutationFn: async () => {
      setSuccessTranslatedCount({ state: "processing" });

      const translateProductPromises = selectedProduct.map(async (product) => {
        const translatedDescription = await translateDescription(product.originDescription);
        const translatedTitle = await translateTitle(product.originTitle);

        setSuccessTranslatedCount(({ count }) => ({ count: count + 1 }));

        const promise = supabase
          .from("products")
          .update({ description: translatedDescription, title: translatedTitle })
          .eq("id", product.id);

        return promise;
      });

      await Promise.all(translateProductPromises);
    },
    onSettled: () => {
      setSuccessTranslatedCount({ state: "end" });
      queryClient.invalidateQueries({ queryKey: ["products", searchParams.keyword, searchParams.uploaded] });
    },
  });

  const checkNaverFormValidation = useCallback((product: NonUndefined<typeof products>[number]) => {
    let result = false;

    switch (product.optionStatus) {
      case "단독형":
      case "조합형":
        result = !!optionKeys.find((key) => !product[key]);
        break;

      default:
        result = !product.inventoryCount;
        break;
    }

    result = !!requiredKeys.find((key) => !product[key]);

    return result;
  }, []);

  const exportNaverProduct = async () => {
    if (!products) return;

    if (selectedProduct.length === 0) {
      return toast("상품을 선택해주세요.", { type: "error" });
    }

    const getImageFileName = (url: string) => {
      const fileExtension = getFileExtension(url);
      return `${url.split("/")[url.split("/").length - 1].replace(fileExtension, "")}.jpg`;
    };

    try {
      selectedProduct.forEach((product) => {
        if (checkNaverFormValidation(product)) {
          throw new Error(`입력되지 않은 정보가 있습니다.\n${product.title ?? product.originTitle}`);
        }
      });

      // 이미지 다운로드 처리
      const zip = new JSZip();
      const imgFolder = zip.folder("images") as JSZip;

      const mainImageUrls = selectedProduct.map((product) => product.mainImage);
      const subImageUrls = selectedProduct.flatMap((product) => product.subImages?.split("\n") ?? []);

      const imageUrls = [...mainImageUrls, ...subImageUrls].filter((url) => url);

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
      selectedProduct.forEach((product, index) => {
        const r = index + 2;

        const subImageNames =
          product.subImages
            ?.split("\n")
            .map((url) => getImageFileName(url))
            .join("\n") ?? "";

        const imageToTag = [product.mainImage, ...(product.subImages?.split("\n") ?? [])]
          .map(
            (url) => `
            <div class="se-component-content se-component-content-normal">
              <div class="se-drop-indicator se-section-align-center" data-direction="top" data-compid>
                <img src="${url}" class="se-image-resource"/>
              </div>
            </div>
          `
          )
          .join("<br/>");

        setCellValues(workSheet, [
          { r, c: 1, value: product.categoryCode },
          { r, c: 2, value: product.title },
          { r, c: 3, value: product.status },
          { r, c: 4, value: product.naverPrice },
          { r, c: 5, value: product.taxStatus },
          { r, c: 6, value: product.inventoryCount ?? "" },
          { r, c: 7, value: product.optionStatus === "옵션없음" ? "" : product.optionStatus },
          { r, c: 8, value: product.optionName ?? "" },
          { r, c: 9, value: product.optionValues ?? "" },
          { r, c: 11, value: product.optionInventoryCount ?? "" },
          { r, c: 17, value: getImageFileName(product.mainImage) },
          { r, c: 18, value: subImageNames },
          {
            r,
            c: 19,
            value: `
            <html>
              <head>
                <style>
                  table {
                    width: 100%;
                    border-collapse: collapse;
                  }
                  table th, table td {
                    border: 1px solid #ddd;
                    padding: 8px;
                    text-align: left;
                  }
                  table th {
                    background-color: #f9f9f9;
                  }
                </style>
              </head>

              <body>
                <div style="text-align:center; font-size:15px;">
                  <div>${imageToTag}</div>
                  <br/><br/><br/>
                  <div>${product.description}</div>
                </div>
              </body>
            </html>
            `,
          },
          { r, c: 20, value: product.brand },
          { r, c: 21, value: product.produceCompany ?? "" },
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
          { r, c: 54, value: product.sale ?? "" },
          { r, c: 55, value: product.sale ? "원" : "" },
        ]);
      });

      // 이미지 다운로드

      // 엑셀 다운로드
      const excelBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
      const blob = new Blob([excelBuffer], { type: "application/octet-stream" });

      zip.file("data.xlsx", blob);
      const zipBlob = await zip.generateAsync({ type: "blob" });

      const fileName = `naver_products_${dayjs(new Date()).format("YYYY.MM.DD:HH:mm")}.zip`;

      saveAs(zipBlob, fileName);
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
            <Image
              src={mainImage}
              alt="product_image"
              className="object-contain min-w-14 max-w-14 min-h-14 max-h-14 pointer-events-auto"
            />
          );

        case "title":
          return (
            <div className="flex flex-col gap-1">
              <p className="text-xs text-gray-500">{item.source}</p>
              <p className="truncate">{title ?? originTitle}</p>

              {optionValues && (
                <div className="flex gap-2 flex-wrap text-xs text-gray-500">
                  {optionValues.split(",").slice(0, 3).join(" / ")}
                  {optionValues.split(",").length > 3 && <span>+{optionValues.split(",").length - 3}</span>}
                </div>
              )}
            </div>
          );

        case "price":
          return Number(item.price).toLocaleString();

        case "naverPrice":
          return Number(item.naverPrice).toLocaleString();

        case "naver":
          const validation = checkNaverFormValidation(item);

          return (
            <Chip variant="flat" size="sm" color={validation ? "warning" : "primary"}>
              {validation ? "미입력" : "입력"}
            </Chip>
          );

        case "uploaded":
          return (
            cellValue && (
              <Chip variant="flat" color="success" size="sm">
                업로드
              </Chip>
            )
          );

        case "actions":
          return (
            <Dropdown>
              <DropdownTrigger>
                <Button isIconOnly size="sm" variant="light" className="text-lg">
                  <BiDotsVerticalRounded />
                </Button>
              </DropdownTrigger>

              <DropdownMenu variant="light">
                <DropdownItem key="edit" href={`product/${item.id}`} target="_blank">
                  상품 수정
                </DropdownItem>

                <DropdownItem key="originUrl" href={item.originUrl} target="_blank">
                  원본 페이지 이동
                </DropdownItem>

                <DropdownItem
                  key="delete"
                  color="danger"
                  onPress={() => {
                    if (confirm("정말로 삭제하시겠습니까?")) deleteProductMutate(item.id);
                  }}
                >
                  상품 삭제
                </DropdownItem>
              </DropdownMenu>
            </Dropdown>
          );

        default:
          return cellValue as string;
      }
    },
    [checkNaverFormValidation, deleteProductMutate]
  );

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasNextPage) {
          fetchNextPage();
        }
      },
      { threshold: 1.0 }
    );

    if (loadMoreRef.current) {
      observer.observe(loadMoreRef.current);
    }

    return () => {
      // eslint-disable-next-line react-hooks/exhaustive-deps
      if (loadMoreRef.current) observer.unobserve(loadMoreRef.current);
    };
  }, [hasNextPage, fetchNextPage]);

  return (
    <>
      <div className="flex flex-col gap-2 justify-center p-2">
        <div className="flex gap-2 items-center">
          <Dropdown>
            <DropdownTrigger>
              <Button size="sm" variant="flat" color="primary">
                편집
              </Button>
            </DropdownTrigger>

            <DropdownMenu variant="light">
              <DropdownSection title="네이버">
                <DropdownItem key="exportProduct" onPress={exportNaverProduct}>
                  상품 리스트 추출
                </DropdownItem>

                <DropdownItem
                  key="batchProductUpdate"
                  onPress={() => {
                    if (selectedProduct.length === 0) {
                      return toast("상품을 선택해주세요.", { type: "warning" });
                    }
                    batchProductUpdate.onOpen();
                  }}
                >
                  상품 편집
                </DropdownItem>
              </DropdownSection>

              <DropdownSection title="공통">
                <DropdownItem key="gpt" onPress={() => translateMutate()}>
                  상품 번역
                </DropdownItem>

                <DropdownItem
                  key="deleteProduct"
                  color="danger"
                  onPress={() => {
                    if (selectedProduct.length === 0) {
                      return toast("상품을 선택해주세요.", { type: "warning" });
                    }

                    if (confirm("정말 삭제하시겠습니까?")) {
                      deleteProductsMutate(selectedProduct.map((product) => product.id));
                    }
                  }}
                >
                  상품 삭제
                </DropdownItem>
              </DropdownSection>
            </DropdownMenu>
          </Dropdown>

          <Dropdown>
            <DropdownTrigger>
              <Button size="sm" variant="flat" color="primary">
                업로드 상태 변경
              </Button>
            </DropdownTrigger>

            <DropdownMenu variant="light">
              {[
                { label: "완료", value: true },
                { label: "미완료", value: false },
              ].map(({ label, value }) => (
                <DropdownItem key={label} title={label} onPress={() => updateUploadedMutate(value)} />
              ))}
            </DropdownMenu>
          </Dropdown>

          <Link href="/product/create">
            <Button size="sm" variant="flat" color="secondary">
              상품 등록
            </Button>
          </Link>
        </div>

        <SearchForm />
      </div>

      <Table
        aria-label="product-table"
        removeWrapper
        isHeaderSticky
        selectionMode="multiple"
        selectedKeys={selectedKeys}
        onSelectionChange={setSelectedKeys}
        classNames={{
          base: "max-h-[calc(100vh-152px)] overflow-y-auto scrollbar-hide",
          th: "first:w-[50px] first:rounded-none last:rounded-none",
        }}
        bottomContent={
          <div ref={loadMoreRef} className="text-center">
            {isFetchingNextPage && <Spinner size="sm" className="p-4" />}
          </div>
        }
      >
        <TableHeader
          columns={[
            { key: "images", label: "썸네일" },
            { key: "title", label: "제목" },
            { key: "price", label: "가격(円)" },
            { key: "naverPrice", label: "가격(₩)" },
            { key: "naver", label: "네이버" },
            { key: "uploaded", label: "업로드" },
            { key: "actions", label: "동작" },
          ]}
        >
          {(column) => <TableColumn key={column.key}>{column.label}</TableColumn>}
        </TableHeader>

        <TableBody
          items={products ?? []}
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
              {(columnKey) => <TableCell className="p-4">{renderCell(items, columnKey)}</TableCell>}
            </TableRow>
          )}
        </TableBody>
      </Table>

      <BatchProductUpdate products={selectedProduct} {...batchProductUpdate} />
    </>
  );
};
