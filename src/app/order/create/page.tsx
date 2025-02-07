"use client";

import { Wrapper } from "@/components/Wrapper";
import { supabase } from "@/configs/supabase";
import { useImmutableState } from "@/hooks/useImmutableState";
import { NaverOrderSheet, OrderTable, SupabaseEnums } from "@/types/common";
import { parseDate } from "@internationalized/date";
import {
  Button,
  Chip,
  ChipProps,
  DateRangePicker,
  Divider,
  Dropdown,
  DropdownItem,
  DropdownMenu,
  DropdownTrigger,
  Image,
  Input,
  Link,
  Modal,
  ModalBody,
  ModalContent,
  Select,
  Selection,
  SelectItem,
  Spinner,
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableHeader,
  TableRow,
  useDisclosure,
} from "@nextui-org/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import clsx from "clsx";
import dayjs from "dayjs";
import { Key, useCallback, useMemo, useState } from "react";
import { NonUndefined, useForm } from "react-hook-form";
import { BiConfused, BiDotsVerticalRounded } from "react-icons/bi";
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
  주문일시: "orderDate",
  개인통관고유부호: "customsNumber",
  결제일: "paymentDate",
  배송메세지: "deliveryMessage",
} as const;

const status = [
  { label: "주문 취소", key: "cancelled" },
  { label: "주문 접수", key: "orderReceived" },
  { label: "발주 완료", key: "orderProcessed" },
  { label: "상품 도착", key: "productArrived" },
  { label: "포장 완료", key: "packingComplete" },
  { label: "출고 완료", key: "shipmentCompleted" },
] as const;

const columns = [
  { key: "status", label: "상태" },
  { key: "orderNumber", label: "주문 번호" },
  { key: "productOrderNumber", label: "상품 주문 번호" },
  { key: "productName", label: "상품명" },
  { key: "quantity", label: "수량" },
  { key: "totalOrderAmount", label: "판매액" },
  { key: "orderDate", label: "주문일" },
  { key: "actions", label: "동작" },
];

interface Option {
  date: { start: string; end: string };
  status: Partial<SupabaseEnums["orderStatus"]>[];
  columns: string[];
}

const excelToData = async (file: File) => {
  const json = await excelToJson(file);

  const result = json.map((item) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const mappedItem: Record<string, any> = {};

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

export default function OrderCreate() {
  const [option, setOption] = useImmutableState<Option>({
    date: {
      start: dayjs().subtract(7, "day").format("YYYY-MM-DD"),
      end: dayjs().format("YYYY-MM-DD"),
    },
    status: ["orderReceived", "orderProcessed", "productArrived", "packingComplete"],
    columns: [
      "status",
      "orderDate",
      "buyerName",
      "productName",
      "optionInfo",
      "quantity",
      "totalOrderAmount",
      "actions",
    ],
  });
  const { isOpen, onOpen, onOpenChange } = useDisclosure();
  const [selectedKeys, setSelectedKeys] = useState<Selection>(new Set());
  const [notConnectedProducts, setNotConnectedProducts] = useState<string[]>([]);

  const queryClient = useQueryClient();
  const naverUploadForm = useForm<{ file: FileList }>();

  const { data: orders = [], isLoading: isOrderLoading } = useQuery({
    queryKey: ["orders", option],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("orders")
        .select("*, product:naverProducts(...products(*))")
        .gte("orderDate", option.date.start)
        .lte("orderDate", option.date.end)
        .in("status", option.status)
        .order("orderDate", { ascending: false })
        .order("createdAt", { ascending: false })
        .order("buyerName");

      if (error) throw error;

      return data;
    },
  });

  const sales = useMemo(() => {
    const summary: Record<
      string,
      {
        image: string | null;
        name: string;
        option: string | null;
        quantity: number;
      }
    > = {};

    orders.forEach((item) => {
      const key = `${item.productName} / ${item.optionInfo}`;

      if (summary[key]) {
        summary[key].quantity += item.quantity;
      } else {
        summary[key] = {
          image: item.product.mainImage,
          name: item.productName,
          option: item.optionInfo,
          quantity: item.quantity,
        };
      }
    });

    return Object.values(summary);
  }, [orders]);

  const { mutate, isLoading } = useMutation({
    mutationFn: async (file: File) => {
      try {
        const json = (await excelToData(file)) as OrderTable["Row"][];
        const productNumbers = json.map((row) => row.productNumber);
        const productOrderNumbers = json.map((row) => row.productOrderNumber);

        const { data: naverProducts, error: naverProductError } = await supabase
          .from("naverProducts")
          .select("id")
          .in("id", productNumbers);
        if (naverProductError) throw naverProductError;

        const connectedProductIds = new Set(naverProducts?.map((product) => product.id));
        const notConnectedProducts = json.filter(({ productNumber }) => !connectedProductIds.has(productNumber));

        const notConnectedProductNames = Array.from(
          new Set(notConnectedProducts.map(({ productName }) => productName))
        );

        if (notConnectedProductNames.length > 0) {
          setNotConnectedProducts(notConnectedProductNames);
          throw new Error("미연동 상품이 존재합니다.");
        }

        const { data: existingOrders, error: existingOrdersError } = await supabase
          .from("orders")
          .select("*")
          .in("productOrderNumber", productOrderNumbers);
        if (existingOrdersError) throw existingOrdersError;

        const existingOrderNumbers = new Set(existingOrders?.map((order) => order.productOrderNumber));

        const newOrders = json.filter(({ productOrderNumber }) => !existingOrderNumbers.has(productOrderNumber));

        if (newOrders.length === 0) return;

        const { error } = await supabase.from("orders").insert(newOrders);
        if (error) throw error;
      } catch (error) {
        throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      toast.success("엑셀 업로드에 성공하였습니다.");
      setNotConnectedProducts([]);
    },
    onError: (error) => {
      const _error = error as Error;

      if (_error.message.includes("미연동 상품이 존재합니다.")) {
        toast.error(_error.message);
      } else {
        toast.error("알 수 없는 오류가 발생했습니다.");
      }
    },
  });

  const { mutate: createSheetMutate } = useMutation({
    mutationFn: async () => {
      const { data: sheet, error: sheetError } = await supabase.from("orderSheets").insert({}).select("*").single();
      if (sheetError) throw sheetError;

      const { error: sheetItemError } = await supabase
        .from("orderSheetItems")
        .insert(selectedOrder.map((order, index) => ({ sheetId: sheet.id, itemId: order.productOrderNumber, index })));
      if (sheetItemError) throw sheetItemError;
    },
    onSuccess: () => {
      toast.success("시트 생성에 성공하였습니다.");
      setSelectedKeys(new Set());
    },
    onError: (error) => {
      const _error = error as Error;
      toast.error(_error.message ?? "시트 생성에 실패하였습니다.");
    },
  });

  const { mutate: updateMemoMutate } = useMutation({
    mutationFn: async ({ memo, productOrderNumber }: { memo: string; productOrderNumber: string }) => {
      const { error } = await supabase.from("orders").update({ memo }).eq("productOrderNumber", productOrderNumber);
      if (error) throw error;
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
    },
  });

  const { mutate: updateStatusMutate } = useMutation({
    mutationFn: async (value: SupabaseEnums["orderStatus"]) => {
      const selectedOrderIds = selectedOrder.map((order) => order.productOrderNumber);

      const { error: error } = await supabase
        .from("orders")
        .update({ status: value })
        .in("productOrderNumber", selectedOrderIds);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("상태를 변경하였습니다.");
      setSelectedKeys(new Set());
    },
    onError: () => {
      toast.error("상태 변경에 실패하였습니다.");
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
    },
  });

  const handleDateChange = useCallback(
    (type: string) => {
      const today = dayjs();
      let start, end;

      switch (type) {
        case "오늘":
          start = today.format("YYYY-MM-DD");
          end = today.format("YYYY-MM-DD");
          break;
        case "어제":
          start = today.subtract(1, "day").format("YYYY-MM-DD");
          end = today.subtract(1, "day").format("YYYY-MM-DD");
          break;
        case "일주일":
          start = today.subtract(7, "day").format("YYYY-MM-DD");
          end = today.format("YYYY-MM-DD");
          break;
        case "저번달":
          start = today.subtract(1, "month").startOf("month").format("YYYY-MM-DD");
          end = today.subtract(1, "month").endOf("month").format("YYYY-MM-DD");
          break;
        case "이번달":
          start = today.startOf("month").format("YYYY-MM-DD");
          end = today.format("YYYY-MM-DD");
          break;
        default:
          return;
      }

      setOption({ date: { start, end } });
    },
    [setOption]
  );

  const renderCell = useCallback(
    (item: NonUndefined<typeof orders>[number], columnKey: Key) => {
      const cellValue = item[columnKey as keyof typeof item];

      switch (columnKey) {
        case "productName":
          return (
            <div className="flex gap-2 items-center">
              {item.product && (
                <Image
                  src={item.product.mainImage as string}
                  alt={cellValue as string}
                  className="min-h-[52px] min-w-[52px] h-[52px] w-[52px] object-cover"
                />
              )}
              <div>
                <p>{item.buyerName}</p>
                <Link
                  href={`https://smartstore.naver.com/standuptokyo/products/${item.productNumber}`}
                  target="_blank"
                  size="sm"
                  className="whitespace-nowrap"
                >
                  {cellValue as string}
                </Link>
                <p className="text-xs">{item.optionInfo}</p>
                {item.memo && <p className="text-xs text-red-500">{item.memo}</p>}
              </div>
            </div>
          );

        case "status":
          const statusMap: Record<string, { label: string; color: ChipProps["color"] }> = {
            cancelled: { label: "주문 취소", color: "danger" },
            orderProcessed: { label: "발주 완료", color: "default" },
            productArrived: { label: "상품 도착", color: "primary" },
            packingComplete: { label: "포장 완료", color: "secondary" },
            shipmentCompleted: { label: "출고 완료", color: "success" },
          };

          const props = statusMap[item.status] ?? { label: "주문 접수", color: "warning" };

          return (
            <Chip size="sm" variant="flat" color={props.color}>
              {props.label}
            </Chip>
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
                <DropdownItem
                  key="memo"
                  onPress={() => {
                    const memo = prompt("메모를 입력해주세요.");
                    updateMemoMutate({ memo: memo ?? "", productOrderNumber: item.productOrderNumber });
                  }}
                >
                  메모
                </DropdownItem>
              </DropdownMenu>
            </Dropdown>
          );

        default:
          return <p className="whitespace-nowrap">{(cellValue?.toLocaleString() as string) ?? "-"}</p>;
      }
    },
    [updateMemoMutate]
  );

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
  }, [createSheetMutate, selectedOrder.length]);

  return (
    <Wrapper title="주문 관리">
      <form
        className="p-4"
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

        {notConnectedProducts.length > 0 && (
          <div className="my-2 text-xs text-red-500">
            <p>미연동 상품이 존재합니다.</p>
            {notConnectedProducts.map((product) => (
              <p key={product}>{product}</p>
            ))}
          </div>
        )}

        <Button isLoading={isLoading} size="sm" type="submit" color="primary" className="mt-2">
          엑셀 업로드
        </Button>
      </form>

      <Divider />

      <div className="flex flex-col gap-4 sm:flex-row p-4">
        <div className="flex flex-col gap-2">
          <DateRangePicker
            size="sm"
            label="날짜"
            value={{ start: parseDate(option.date.start), end: parseDate(option.date.end) }}
            onChange={(date) => {
              if (date) {
                const { start, end } = date;
                setOption({ date: { start: start.toString(), end: end.toString() } });
              }
            }}
          />

          <div className="flex gap-2">
            {["오늘", "어제", "일주일", "저번달", "이번달"].map((value) => (
              <Button key={value} size="sm" variant="flat" onPress={() => handleDateChange(value)}>
                {value}
              </Button>
            ))}
          </div>
        </div>

        <Select
          label="상태"
          size="sm"
          selectionMode="multiple"
          selectedKeys={option.status}
          onSelectionChange={(option) => setOption({ status: [...option] as Option["status"] })}
        >
          {status.map(({ label, key }) => (
            <SelectItem key={key} value={key}>
              {label}
            </SelectItem>
          ))}
        </Select>

        <Select
          label="열"
          size="sm"
          selectionMode="multiple"
          selectedKeys={option.columns}
          onSelectionChange={(option) => setOption({ columns: [...option] as Option["columns"] })}
        >
          {columns.map(({ label, key }) => (
            <SelectItem key={key} value={key}>
              {label}
            </SelectItem>
          ))}
        </Select>
      </div>

      <div className="flex gap-2 p-4">
        <Button size="sm" color="primary" onPress={handleCreateSheet}>
          주문 시트 생성
        </Button>

        <Dropdown>
          <DropdownTrigger>
            <Button color="secondary" variant="flat" size="sm">
              상품 상태 변경
            </Button>
          </DropdownTrigger>

          <DropdownMenu>
            {status.map(({ key, label }) => (
              <DropdownItem key={key} onPress={() => updateStatusMutate(key as SupabaseEnums["orderStatus"])}>
                {label}
              </DropdownItem>
            ))}
          </DropdownMenu>
        </Dropdown>

        <Button size="sm" onPress={onOpen}>
          주문량 보기
        </Button>
      </div>

      <Table
        isStriped
        aria-label="product-table"
        selectionMode="multiple"
        isHeaderSticky
        removeWrapper
        selectedKeys={selectedKeys}
        onSelectionChange={setSelectedKeys}
        classNames={{ base: clsx(`max-h-[calc(100vh-160px)] overflow-y-auto scrollbar-hide`) }}
      >
        <TableHeader columns={columns.filter((column) => option.columns.includes(column.key))}>
          {(column) => (
            <TableColumn key={column.key} className="overflow">
              {column.label}
            </TableColumn>
          )}
        </TableHeader>

        <TableBody
          items={orders}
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

      <Modal size="3xl" isOpen={isOpen} onOpenChange={onOpenChange}>
        <ModalContent>
          {() => (
            <>
              <ModalBody>
                <p className="text-lg font-bold">총 주문량</p>

                <Table
                  removeWrapper
                  aria-label="product-sales-table"
                  classNames={{
                    base: "max-h-[500px] overflow-x-scroll",
                  }}
                >
                  <TableHeader
                    columns={[
                      { key: "name", label: "상품명" },
                      { key: "quantity", label: "수량" },
                    ]}
                  >
                    {(column) => <TableColumn key={column.key}>{column.label}</TableColumn>}
                  </TableHeader>

                  <TableBody items={sales}>
                    {({ image, name, option, quantity }) => (
                      <TableRow key={name}>
                        <TableCell className="flex gap-2 items-center">
                          {image && (
                            <Image
                              src={image}
                              alt={name}
                              className="min-h-[40px] min-w-[40px] h-[40px] w-[40px] object-cover"
                            />
                          )}

                          <div>
                            <p>{name}</p>
                            {option && <p className="text-xs">{option}</p>}
                          </div>
                        </TableCell>
                        <TableCell>{quantity}</TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </ModalBody>
            </>
          )}
        </ModalContent>
      </Modal>
    </Wrapper>
  );
}
