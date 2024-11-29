"use client";

import { deleteProduct, getAllProduct } from "@/apis/product";
import { Wrapper } from "@/components/Wrapper";
import { Image, Spinner, Table, TableBody, TableCell, TableColumn, TableHeader, TableRow } from "@nextui-org/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import clsx from "clsx";
import dayjs from "dayjs";
import Link from "next/link";
import { Key, useCallback } from "react";
import { NonUndefined } from "react-hook-form";
import { BiSolidTrashAlt } from "react-icons/bi";
import { toast } from "react-toastify";

const columnWidths = {
  id: "w-16",
  images: "w-20",
  title: "w-auto",
  price: "w-24",
  createdAt: "w-40",
  url: "w-20",
  actions: "w-20",
} as const;

export default function Product() {
  const queryClient = useQueryClient();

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

  const renderCell = useCallback((item: NonUndefined<typeof products>[number], columnKey: Key) => {
    const cellValue = item[columnKey as keyof typeof item];

    console.log(item);

    switch (columnKey) {
      case "images":
        return (
          <Image
            src={item.images[0]?.url}
            alt="product_image"
            className="object-contain min-w-14 max-w-14 min-h-14 max-h-14"
          />
        );

      case "title":
        return (
          <Link href={`product/${item.id}`} className="flex flex-col gap-1">
            <p className="text-xs text-gray-500">{item.source}</p>
            <p className="truncate">{item.title}</p>

            {item.options && (
              <div className="flex gap-2 flex-wrap text-xs text-gray-500">
                <span>
                  {item.options
                    .slice(0, 3)
                    .map((option) => option.name)
                    .join(" / ")}
                </span>

                {item.options.length > 3 && <span>+{item.options.length - 3}</span>}
              </div>
            )}
          </Link>
        );

      case "price":
        return item.price.toLocaleString();

      case "createdAt":
        return dayjs(item.createdAt).format("YYYY. MM. DD. HH:mm");

      case "url":
        return (
          <Link href={item.url} target="_blank" className="text-blue-500 hover:underline">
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
  }, []);

  return (
    <Wrapper title="상품 관리">
      <Table
        layout="fixed"
        removeWrapper
        isHeaderSticky
        classNames={{
          base: "max-h-[calc(100vh-65px)] overflow-y-auto",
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
            <TableColumn
              key={column.key}
              className={clsx([columnWidths[column.key as keyof typeof columnWidths]])}
              style={{
                borderEndStartRadius: 0,
                borderStartStartRadius: 0,
                borderStartEndRadius: 0,
                borderEndEndRadius: 0,
              }}
            >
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
    </Wrapper>
  );
}
