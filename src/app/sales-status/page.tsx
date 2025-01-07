"use client";

import { useProviders } from "@/components/Providers";
import { Wrapper } from "@/components/Wrapper";
import { supabase } from "@/configs/supabase";
import { Spinner, Table, TableBody, TableCell, TableColumn, TableHeader, TableRow } from "@nextui-org/react";
import { useQuery } from "@tanstack/react-query";
import { Key, useCallback, useMemo } from "react";
import { NonUndefined } from "react-hook-form";
import { BiConfused } from "react-icons/bi";

const calculateDiscountedAmount = (originalAmount: number, percentage: number) => {
  return Math.floor(originalAmount - originalAmount * (percentage / 100));
};

export default function SalesStatus() {
  const {
    constants: { rate, naverCharge, naverShippingCharge },
  } = useProviders();

  const { data: orders = [], isLoading } = useQuery({
    queryKey: ["orders"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("orders")
        .select("*")
        .order("orderDate", { ascending: false, nullsFirst: false });
      if (error) throw error;

      return data;
    },
  });

  const groupByShippingBundleNumber = useMemo(() => {
    return orders.reduce<Record<string, NonUndefined<typeof orders>[number][]>>((acc, item) => {
      const { shippingBundleNumber } = item;

      if (!acc[shippingBundleNumber]) {
        acc[shippingBundleNumber] = [];
      }

      acc[shippingBundleNumber].push(item);

      return acc;
    }, {});
  }, [orders]);

  // 매출
  const _totalOrderAmount = useMemo(
    () => orders.reduce((acc, { totalOrderAmount }) => acc + totalOrderAmount, 0),
    [orders]
  );

  const _totalOrderAmountWithFee = useMemo(
    () => calculateDiscountedAmount(_totalOrderAmount, Number(naverCharge)),
    [_totalOrderAmount]
  );

  const _totalShippingCost = useMemo(() => {
    return orders.reduce((acc, { shippingBundleNumber, totalShippingCost }) => {
      const _totalShippingCost = totalShippingCost / groupByShippingBundleNumber[shippingBundleNumber].length;

      return acc + _totalShippingCost;
    }, 0);
  }, [groupByShippingBundleNumber]);

  const _totalShippingCostWithFee = useMemo(
    () => calculateDiscountedAmount(_totalShippingCost, Number(naverShippingCharge)),
    [_totalShippingCost]
  );

  const _totalAmount = useMemo(
    () => _totalOrderAmountWithFee + _totalShippingCostWithFee,
    [_totalOrderAmountWithFee, _totalShippingCostWithFee]
  );

  const _totalAmountYen = useMemo(() => Math.floor((_totalAmount * 100) / Number(rate)), [_totalAmount]);

  // 지출
  const _totalProductPrice = useMemo(() => orders.reduce((acc, order) => acc + order.productPrice, 0), [orders]);

  const _totalLocalShippingCost = useMemo(
    () => orders.reduce((acc, order) => acc + order.localShippingCost, 0),
    [orders]
  );

  const _totalGlobalShippingCost = useMemo(
    () => orders.reduce((acc, order) => acc + order.globalShippingCost, 0),
    [orders]
  );

  const _totalCost = useMemo(() => {
    return _totalProductPrice + _totalLocalShippingCost + _totalGlobalShippingCost;
  }, [_totalProductPrice, _totalLocalShippingCost, _totalGlobalShippingCost]);

  const _totalRefundAmount = useMemo(() => _totalProductPrice - _totalProductPrice / 1.1, [_totalProductPrice]);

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
      const { productPrice, localShippingCost, globalShippingCost, totalOrderAmount, shippingBundleNumber } = item;
      const cellValue = item[columnKey as keyof typeof item];

      const _totalShippingCost = calculateDiscountedAmount(
        item.totalShippingCost / groupByShippingBundleNumber[shippingBundleNumber].length,
        Number(naverShippingCharge)
      );
      const _totalOrderAmount = calculateDiscountedAmount(item.totalOrderAmount, Number(naverCharge));

      switch (columnKey) {
        case "productPrice":
        case "localShippingCost":
        case "globalShippingCost":
          return <p>¥{cellValue?.toLocaleString()}</p>;

        case "totalOrderAmount":
          return <p>₩{_totalOrderAmount.toLocaleString()}</p>;

        case "totalShippingCost":
          return <p>₩{_totalShippingCost.toLocaleString()}</p>;

        case "totalCost":
          return (
            <p className="text-red-500">¥{(productPrice + localShippingCost + globalShippingCost).toLocaleString()}</p>
          );

        case "totalAmount":
          return <p className="text-blue-500">₩{(_totalShippingCost + _totalOrderAmount).toLocaleString()}</p>;

        case "refundAmount":
          return <p className="text-purple-500">¥{(productPrice - productPrice / 1.1).toLocaleString()}</p>;

        default:
          return <p className="whitespace-nowrap">{cellValue ?? "-"}</p>;
      }
    },
    [groupByShippingBundleNumber]
  );

  return (
    <Wrapper title="매출 현황">
      <div className="text-sm p-2">
        <div className="flex gap-4">
          <p>총 매출액 : ₩{_totalOrderAmount.toLocaleString()}</p>
          <p>총 매출액 (수수료) : ₩{_totalOrderAmountWithFee.toLocaleString()}</p>
          <p>총 수령 배송비 : ₩{_totalShippingCost.toLocaleString()}</p>
          <p>총 수령 배송비 (수수료) : ₩{_totalShippingCostWithFee.toLocaleString()}</p>
        </div>

        <div className="flex gap-4">
          <p className="text-blue-500">총합 (수수료 적용) : ₩{_totalAmount.toLocaleString()}</p>
          <p className="text-blue-500">총합 (수수료 적용) : ¥{_totalAmountYen.toLocaleString()}</p>
          <p className="text-blue-500">예상 환급액 : ¥{_totalRefundAmount.toLocaleString()}</p>
          <p className="text-blue-500">예상 환급액 (수수료 적용) : ¥{_totalRefundAmountWithFee.toLocaleString()}</p>
        </div>
      </div>

      <div className="text-sm p-2">
        <div className="flex gap-4">
          <p>총 상품 구매액 : ¥{_totalProductPrice.toLocaleString()}</p>
          <p>총 국내 배송비 : ¥{_totalLocalShippingCost.toLocaleString()}</p>
          <p>총 국제 구매액 : ¥{_totalGlobalShippingCost.toLocaleString()}</p>
        </div>

        <div className="flex gap-4">
          <p className="text-red-500">총 지출액 : ¥{_totalCost.toLocaleString()}</p>
        </div>
      </div>

      <div className="text-sm p-2">손익 : {total.toLocaleString()}</div>

      <Table
        isStriped
        aria-label="sales-table"
        removeWrapper
        isHeaderSticky
        classNames={{
          base: "max-h-[calc(100vh-285px)] overflow-x-scroll",
        }}
      >
        <TableHeader
          columns={[
            { key: "orderNumber", label: "주문 번호" },
            { key: "productOrderNumber", label: "상품 주문 번호" },
            { key: "orderDate", label: "주문일" },
            { key: "buyerName", label: "구매자" },
            { key: "totalCost", label: "총 지출액" },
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
