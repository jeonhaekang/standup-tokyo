"use client";

import { useProviders } from "@/components/Providers";
import { Wrapper } from "@/components/Wrapper";
import { supabase } from "@/configs/supabase";
import { parseDate } from "@internationalized/date";
import {
  Button,
  DateRangePicker,
  Divider,
  Spinner,
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableHeader,
  TableRow,
} from "@nextui-org/react";
import { useQuery } from "@tanstack/react-query";
import dayjs from "dayjs";
import { Key, useCallback, useMemo, useState } from "react";
import { NonUndefined } from "react-hook-form";
import { BiConfused } from "react-icons/bi";

const calculateDiscountedAmount = (originalAmount: number, percentage: number) => {
  return Math.floor(originalAmount - originalAmount * (percentage / 100));
};

export default function SalesStatus() {
  const {
    constants: { rate, naverCharge, naverShippingCharge },
  } = useProviders();

  const [date, setDate] = useState({
    start: dayjs().subtract(7, "day").format("YYYY-MM-DD"),
    end: dayjs().format("YYYY-MM-DD"),
  });

  const { data: orders = [], isLoading } = useQuery({
    queryKey: ["orders", date],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("orders")
        .select("*")
        .order("orderDate", { ascending: false, nullsFirst: false })
        .gte("orderDate", date.start)
        .lte("orderDate", date.end);
      if (error) throw error;

      return data;
    },
  });

  const handleDateChange = useCallback((type: string) => {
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
      case "저번주":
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

    setDate({ start, end });
  }, []);

  // 총 매출액
  const _totalOrderAmount = useMemo(
    () => orders.reduce((acc, { totalOrderAmount }) => acc + totalOrderAmount, 0),
    [orders]
  );

  // 총 매출액 (수수료)
  const _totalOrderAmountWithFee = useMemo(
    () => calculateDiscountedAmount(_totalOrderAmount, Number(naverCharge)),
    [_totalOrderAmount, naverCharge]
  );

  // 총 수령 배송비
  const _totalShippingCost = useMemo(() => {
    return orders.reduce((acc, { totalShippingCost }) => acc + totalShippingCost, 0);
  }, [orders]);

  // 총 수령 배송비 (수수료)
  const _totalShippingCostWithFee = useMemo(
    () => calculateDiscountedAmount(_totalShippingCost, Number(naverShippingCharge)),
    [_totalShippingCost, naverShippingCharge]
  );

  //  총합 (수수료 적용)
  const _totalAmount = useMemo(
    () => _totalOrderAmountWithFee + _totalShippingCostWithFee,
    [_totalOrderAmountWithFee, _totalShippingCostWithFee]
  );

  // 총합 엔 (수수료 적용)
  const _totalAmountYen = useMemo(() => Math.floor((_totalAmount * 100) / Number(rate)), [_totalAmount, rate]);

  // 총 상품 구매액
  const _totalProductPrice = useMemo(() => orders.reduce((acc, order) => acc + order.productPrice, 0), [orders]);

  // 총 국내 배송비
  const _totalLocalShippingCost = useMemo(
    () => orders.reduce((acc, order) => acc + order.localShippingCost, 0),
    [orders]
  );

  // 총 국제 배송비
  const _totalGlobalShippingCost = useMemo(
    () => orders.reduce((acc, order) => acc + order.globalShippingCost, 0),
    [orders]
  );

  // 총 지출액
  const _totalCost = useMemo(() => {
    return _totalProductPrice + _totalLocalShippingCost + _totalGlobalShippingCost;
  }, [_totalProductPrice, _totalLocalShippingCost, _totalGlobalShippingCost]);

  // 예상 환급액
  const _totalRefundAmount = useMemo(
    () => Math.floor(_totalProductPrice - _totalProductPrice / 1.1),
    [_totalProductPrice]
  );

  // 예상 환급액 (수수료 적용)
  const _totalRefundAmountWithFee = useMemo(
    () => calculateDiscountedAmount(_totalRefundAmount, 30),
    [_totalRefundAmount]
  );

  const total = useMemo(
    () => _totalAmountYen + _totalRefundAmountWithFee - _totalCost,
    [_totalAmountYen, _totalRefundAmountWithFee, _totalCost]
  );

  const renderCell = useCallback(
    (item: NonUndefined<typeof orders>[number], columnKey: Key) => {
      const { productPrice, localShippingCost, globalShippingCost } = item;
      const cellValue = item[columnKey as keyof typeof item];

      const _totalShippingCost = calculateDiscountedAmount(item.totalShippingCost, Number(naverShippingCharge));
      const _totalOrderAmount = calculateDiscountedAmount(item.totalOrderAmount, Number(naverCharge));
      const _totalAmount = _totalShippingCost + _totalOrderAmount;
      const _totalAmountYen = Math.floor((_totalAmount * 100) / Number(rate));
      const _totalCost = productPrice + localShippingCost + globalShippingCost;
      const _refundAmount = Math.floor(productPrice - productPrice / 1.1);
      const _profit = _totalAmountYen - _totalCost;

      switch (columnKey) {
        case "productPrice":
        case "localShippingCost":
        case "globalShippingCost":
          return <p>{cellValue?.toLocaleString()}¥</p>;

        case "totalOrderAmount":
          return <p>{_totalOrderAmount.toLocaleString()}₩</p>;

        case "totalShippingCost":
          return <p>{_totalShippingCost.toLocaleString()}₩</p>;

        case "profit":
          return <p className="text-purple-500">{_profit.toLocaleString()}¥</p>;

        case "profitWithFee":
          return <p className="text-green-500">{(_profit + _refundAmount).toLocaleString()}¥</p>;

        case "totalCost":
          return <p className="text-red-500">{_totalCost.toLocaleString()}¥</p>;

        case "totalAmount":
          return <p>{_totalAmount.toLocaleString()}₩</p>;

        case "totalAmountYen":
          return <p className="text-blue-500">{_totalAmountYen.toLocaleString()}¥</p>;

        case "refundAmount":
          return <p>{Math.floor(productPrice - productPrice / 1.1).toLocaleString()}¥</p>;

        default:
          return <p className="whitespace-nowrap">{cellValue ?? "-"}</p>;
      }
    },
    [naverCharge, naverShippingCharge, rate]
  );

  return (
    <Wrapper title="매출 현황">
      <div className="flex flex-col gap-4 p-2 text-sm">
        <div>
          <div className="flex gap-4">
            <p>총 매출액 : ₩{_totalOrderAmount.toLocaleString()}</p>
            <p>총 매출액 (수수료 적용) : ₩{_totalOrderAmountWithFee.toLocaleString()}</p>
            <p>총 수령 배송비 : ₩{_totalShippingCost.toLocaleString()}</p>
            <p>총 수령 배송비 (수수료 적용) : ₩{_totalShippingCostWithFee.toLocaleString()}</p>
          </div>

          <div className="flex gap-4">
            <p className="text-blue-500">총합 (수수료 적용) : ₩{_totalAmount.toLocaleString()}</p>
            <p className="text-blue-500">총합 (수수료 적용) : ¥{_totalAmountYen.toLocaleString()}</p>
            <p className="text-blue-500">예상 환급액 : ¥{_totalRefundAmount.toLocaleString()}</p>
            <p className="text-blue-500">예상 환급액 (수수료 적용) : ¥{_totalRefundAmountWithFee.toLocaleString()}</p>
          </div>
        </div>

        <div>
          <div className="flex gap-4">
            <p>총 상품 구매액 : ¥{_totalProductPrice.toLocaleString()}</p>
            <p>총 국내 배송비 : ¥{_totalLocalShippingCost.toLocaleString()}</p>
            <p>총 국제 배송비 : ¥{_totalGlobalShippingCost.toLocaleString()}</p>
          </div>

          <div className="flex gap-4">
            <p className="text-red-500">총 지출액 : ¥{_totalCost.toLocaleString()}</p>
          </div>
        </div>

        <div>손익 : ¥{total.toLocaleString()}</div>

        <Divider />

        <div className="flex flex-col gap-2">
          <DateRangePicker
            className="max-w-xs"
            label="날짜"
            labelPlacement="outside"
            value={{ start: parseDate(date.start), end: parseDate(date.end) }}
            onChange={(date) => {
              if (date) {
                const { start, end } = date;
                setDate({ start: start.toString(), end: end.toString() });
              }
            }}
          />

          <div className="flex gap-2">
            {["오늘", "어제", "저번주", "저번달", "이번달"].map((value) => (
              <Button key={value} size="sm" variant="flat" onPress={() => handleDateChange(value)}>
                {value}
              </Button>
            ))}
          </div>
        </div>
      </div>

      <Table
        isStriped
        aria-label="sales-table"
        removeWrapper
        isHeaderSticky
        classNames={{
          base: "max-h-[calc(100vh-352px)] overflow-x-scroll",
        }}
      >
        <TableHeader
          columns={[
            { key: "orderNumber", label: "주문 번호" },
            { key: "productOrderNumber", label: "상품 주문 번호" },
            { key: "orderDate", label: "주문일" },
            { key: "buyerName", label: "구매자" },
            { key: "profit", label: "손익" },
            { key: "profitWithFee", label: "손익 (환급액 포함)" },
            { key: "totalCost", label: "총 지출액" },
            { key: "totalAmountYen", label: "총 매출액 (¥)" },
            { key: "totalAmount", label: "총 매출액" },
            { key: "refundAmount", label: "환급액" },
            { key: "productPrice", label: "상품 구매액" },
            { key: "localShippingCost", label: "국내 배송비" },
            { key: "globalShippingCost", label: "국제 배송비" },
            { key: "totalOrderAmount", label: "매출" },
            { key: "totalShippingCost", label: "수령 배송비" },
            { key: "productName", label: "구매 상품명" },
          ]}
        >
          {(column) => (
            <TableColumn key={column.key} className=" overflow">
              {column.label}
            </TableColumn>
          )}
        </TableHeader>

        <TableBody
          items={orders}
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
            <TableRow key={items.productOrderNumber}>
              {(columnKey) => <TableCell className="p-4">{renderCell(items, columnKey)}</TableCell>}
            </TableRow>
          )}
        </TableBody>
      </Table>
    </Wrapper>
  );
}
