"use client";

import { Wrapper } from "@/components/Wrapper";
import { supabase } from "@/configs/supabase";
import { OrderTable, ProductTable } from "@/types/common";
import { Button, Card, CardBody, CardFooter, CardHeader } from "@nextui-org/react";
import { useQuery } from "@tanstack/react-query";
import * as XLSX from "xlsx";

// 주문 데이터 타입 정의
interface Order {
  id: number;
  orderNumber: string;
  [key: string]: any; // 추가 필드에 대한 유연성
}

// 시트 아이템 타입 정의
interface OrderSheetItem {
  id: number;
  sheetId: string;
  orders: Order[];
}

// 컴포넌트 Props 타입 정의
interface SheetProps {
  params: {
    sheetId: string;
  };
}

export default function Sheet({ params: { sheetId } }: SheetProps) {
  const { data: items = [] } = useQuery({
    queryKey: ["sheet", sheetId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("orderSheetItems")
        .select("...orders(*, product:naverProducts(...products(*)))")
        .eq("sheetId", sheetId)
        .returns<(OrderTable["Row"] & { product: ProductTable["Row"] })[]>();

      if (error) throw error;
      return data;
    },
  });

  console.log(items);

  // 그룹화된 데이터 타입 정의
  const groupedData = items.reduce((acc, item) => {
    const orderNumber = item.orderNumber; // 첫 번째 주문의 orderNumber를 사용

    if (orderNumber) {
      if (!acc[orderNumber]) {
        acc[orderNumber] = [];
      }
      acc[orderNumber].push(item);
    }
    return acc;
  }, {} as { [key: string]: OrderTable["Row"][] });

  const handleDownloadExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(items);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "주문 데이터");

    XLSX.writeFile(workbook, `order_sheet_${sheetId}.xlsx`);
  };

  return (
    <Wrapper title="주문 시트" className="flex flex-col gap-4 p-6">
      <div>
        <Button size="sm" color="primary" onPress={handleDownloadExcel}>
          도쿄패스 인보이스 다운
        </Button>
      </div>

      <p className="text-sm">총 {Object.keys(groupedData).length}건</p>

      <div className="flex flex-col gap-6 text-sm">
        {Object.entries(groupedData).map(([orderNumber, items], index) => {
          const { buyerName } = items[0];

          return (
            <Card key={orderNumber}>
              <CardHeader className="flex flex-col items-start">
                <p className="text-blue-600">#{index + 1}</p>
                <p>주문 번호 : {orderNumber}</p>
                <p>{buyerName}</p>
              </CardHeader>

              <CardBody className="flex flex-col gap-4">
                {items.map(
                  ({ productNumber, buyerName, recipientName, deliveryAddress, productName, quantity, ...item }) => (
                    <Card shadow="sm">
                      <CardHeader>상품 주문 번호 : {productNumber}</CardHeader>

                      <CardBody>
                        <p>
                          {productName} {quantity}개
                        </p>
                      </CardBody>

                      {buyerName !== recipientName && (
                        <CardFooter className="flex flex-col items-start">
                          <p>{recipientName}</p>
                          <p>{deliveryAddress}</p>
                          <p className="text-red-500 text-xs">주의 : 주문자와 수취자가 다릅니다.</p>
                        </CardFooter>
                      )}
                    </Card>
                  )
                )}
              </CardBody>
            </Card>
          );
        })}
      </div>
    </Wrapper>
  );
}
