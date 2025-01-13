"use client";

import { Wrapper } from "@/components/Wrapper";
import { supabase } from "@/configs/supabase";
import { OrderTable, ProductTable } from "@/types/common";
import {
  Button,
  Card,
  CardBody,
  CardFooter,
  CardHeader,
  Image,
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
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { ProductPriceForm } from "./components/productPriceForm";
import { ShippingPriceForm } from "./components/shippingPriceForm";
import { UpdateWeightForm } from "./components/updateWeightForm";

type OrderSheetItem = (OrderTable["Row"] & { product: ProductTable["Row"] })[];

interface SheetProps {
  params: {
    sheetId: string;
  };
}

export default function Sheet({ params: { sheetId } }: SheetProps) {
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data: items = [], isLoading } = useQuery({
    queryKey: ["sheet", sheetId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("orderSheetItems")
        .select("...orders(*, product:naverProducts(...products(*)))")
        .eq("sheetId", Number(sheetId))
        .order("id", { ascending: false })
        .returns<OrderSheetItem>();

      if (error) throw error;
      return data;
    },
  });

  // 그룹화된 데이터 타입 정의
  const groupedData = items.reduce((acc, item) => {
    const orderNumber = item.orderNumber;

    if (orderNumber) {
      if (!acc[orderNumber]) {
        acc[orderNumber] = [];
      }
      acc[orderNumber].push(item);
    }
    return acc;
  }, {} as { [key: string]: OrderSheetItem });

  const { mutate: downloadExcelMutate } = useMutation({
    mutationFn: async () => {
      const invoiceFilteredItems = items.filter(
        ({ product: { invoiceCode, invoicePrice, invoiceTitle } }) => !invoiceCode || !invoicePrice || !invoiceTitle
      );

      if (invoiceFilteredItems.length > 0) {
        throw new Error(
          `인보이스 정보가 입력되지 않은 주문건이 존재합니다.
          [${[...new Set(invoiceFilteredItems.map((item) => item.productName))].join(", ")}]`
        );
      }

      const weightFilteredItems = items.filter(({ weight }) => !weight);

      if (weightFilteredItems.length > 0) {
        throw new Error(
          `무게가 입력되지 않은 주문건이 존재합니다.
          [${[...new Set(weightFilteredItems.map((item) => item.orderNumber))].join(", ")}]`
        );
      }

      // 사용 가능한 송장 번호 가져오기
      const { data: trackingNumbers, error } = await supabase
        .from("trackingNumbers")
        .select("*")
        .eq("used", false)
        .order("id");
      if (error) throw error;

      let number = 1;

      const tracking: Pick<OrderSheetItem[number], "productOrderNumber" | "trackingNumber">[] = [];

      const formattedItems = Object.entries(groupedData).flatMap(([, group]) => {
        const existingTrackingNumber = group[0].trackingNumber;

        let trackingNumber = existingTrackingNumber;

        if (!trackingNumber) {
          if (!trackingNumbers[number - 1]?.trackingNumber) {
            throw new Error("사용 가능한 송장 번호가 부족합니다.");
          }
          trackingNumber = trackingNumbers[number - 1].trackingNumber;
          tracking.push({ productOrderNumber: group[0].productOrderNumber, trackingNumber });
        }

        const referenceNo = `A${dayjs().format("YYMMDD")}${number.toString().padStart(3, "0")}`;
        number++;

        // 그룹의 모든 항목에 동일한 TrackingNo와 ReferenceNo 할당
        return group.map((item) => ({
          ReferenceNo: referenceNo,
          TrackingNo: trackingNumber,
          "Rcvr Kana": item.recipientName,
          "Rcvr Name": item.recipientName,
          "Rcvr PostalCode": item.postalCode,
          "Rcvr Address1": item.deliveryAddress,
          "Rcvr Address2": "",
          "Rcvr TelNo": item.recipientContact,
          "Sender Code": "",
          "Sender Name1": "",
          "Sender Name2": "",
          "Sender PostalCode": "",
          "Sender Address1": "",
          "Sender Address2": "",
          "Sender Address3": "",
          "Sender  TelNo": "",
          "Carton Num": "1",
          "G/W(kg)": item.weight,
          Remarks: item.customsNumber,
          Postage: "",
          Discount: "",
          Point: "",
          Comment1: item.deliveryMessage,
          Comment2: "",
          Comment3: "",
          Comment4: "",
          Comment5: "",
          Comment6: "",
          "Item Cd": "",
          "Item Name": item.product.invoiceTitle,
          "Item Origin": "JP",
          "Item Piece": 1,
          "Item UnitPrice": item.product.invoicePrice,
          "Item HSCODE": item.product.invoiceCode,
        }));
      });

      console.log(formattedItems);

      // const formattedItems = items.map((item, index) => {

      //   // 송장 번호가 없는 경우 새 번호 할당
      //   let trackingNumber = item.trackingNumber;

      //   if (!trackingNumber) {
      //     if (trackingNumbers[number]?.trackingNumber) {
      //       trackingNumber = trackingNumbers[number].trackingNumber;
      //       tracking.push({ productOrderNumber: item.productOrderNumber, trackingNumber });
      //     } else {
      //       throw new Error("사용 가능한 송장 번호가 부족합니다.");
      //     }
      //   }

      //   if (item.orderNumber !== items[index + 1]?.orderNumber) {
      //     number++;
      //     // previousOrderNumber = item.orderNumber;
      //   }

      //   return {
      //     ReferenceNo: `A${dayjs().format("YYMMDD")}${number.toString().padStart(3, "0")}`,
      //     TrackingNo: trackingNumber,
      //     "Rcvr Kana": item.recipientName,
      //     "Rcvr Name": item.recipientName,
      //     "Rcvr PostalCode": item.postalCode,
      //     "Rcvr Address1": item.deliveryAddress,
      //     "Rcvr Address2": "",
      //     "Rcvr TelNo": item.recipientContact,
      //     "Sender Code": "",
      //     "Sender Name1": "",
      //     "Sender Name2": "",
      //     "Sender PostalCode": "",
      //     "Sender Address1": "",
      //     "Sender Address2": "",
      //     "Sender Address3": "",
      //     "Sender  TelNo": "",
      //     "Carton Num": "1",
      //     "G/W(kg)": item.weight,
      //     Remarks: item.customsNumber,
      //     Postage: "",
      //     Discount: "",
      //     Point: "",
      //     Comment1: item.deliveryMessage,
      //     Comment2: "",
      //     Comment3: "",
      //     Comment4: "",
      //     Comment5: "",
      //     Comment6: "",
      //     "Item Cd": "",
      //     "Item Name": item.product.invoiceTitle,
      //     "Item Origin": "JP",
      //     "Item Piece": 1,
      //     "Item UnitPrice": item.product.invoicePrice,
      //     "Item HSCODE": item.product.invoiceCode,
      //   };
      // });

      console.log(formattedItems);

      // 송장 번호 할당된 항목 업데이트
      // const promises = tracking.map(async ({ productOrderNumber, trackingNumber }) => {
      //   const { error } = await supabase
      //     .from("orders")
      //     .update({ trackingNumber })
      //     .eq("productOrderNumber", productOrderNumber);

      //   if (error) throw error;
      // });

      // await Promise.all(promises);

      // // 새로 할당된 송장 번호 사용 완료 상태로 갱신
      // const usedTrackingNumbers = tracking.map(({ trackingNumber }) => trackingNumber as string);

      // const { error: updateTrackingNumberError } = await supabase
      //   .from("trackingNumbers")
      //   .update({ used: true })
      //   .in("trackingNumber", usedTrackingNumbers);
      // if (updateTrackingNumberError) throw updateTrackingNumberError;

      // // 엑셀 파일 생성
      // const worksheet = XLSX.utils.json_to_sheet(formattedItems);
      // const workbook = XLSX.utils.book_new();
      // XLSX.utils.book_append_sheet(workbook, worksheet, "주문 데이터");

      // XLSX.writeFile(workbook, `라온_${dayjs().format("YYYY_MM_DD")}.xlsx`);
    },
    onError: (error) => {
      const _error = error as Error;
      toast.error(_error.message);
    },
  });

  const { mutate: updateShipmentComplete } = useMutation({
    mutationFn: async (productOrderNumbers: string[]) => {
      const { error } = await supabase
        .from("orders")
        .update({ status: "packingComplete" })
        .in("productOrderNumber", productOrderNumbers);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("출고 상태 변경에 성공하였습니다.");
    },
    onError: () => {
      toast.error("출고 상태 변경에 실패하였습니다.");
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["sheet", sheetId] });
    },
  });

  const { mutate: sheetDeleteMutate } = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("orderSheets").delete().eq("id", Number(sheetId));
      if (error) throw error;
    },
    onSuccess: () => router.replace("/order"),
  });

  const getIsShipmentCompleteAll = (_items: OrderSheetItem) => {
    return (
      _items.filter(({ status }) => status === "shipmentCompleted" || status === "packingComplete").length !==
      items.length
    );
  };

  return (
    <Wrapper title="주문 시트" className="flex flex-col gap-4 p-6">
      <div className="flex gap-2">
        <Button size="sm" color="primary" onPress={() => downloadExcelMutate()}>
          도쿄패스 인보이스 다운
        </Button>

        <Button
          size="sm"
          color="success"
          variant="flat"
          onPress={() => updateShipmentComplete(items.map((item) => item.productOrderNumber))}
        >
          전 주문건 포장 처리
        </Button>

        <Button
          size="sm"
          color="danger"
          variant="flat"
          onPress={() => {
            const keyword = prompt("시트를 삭제 하시겠습니까? 삭제를 입력해주세여");

            if (keyword === "삭제") sheetDeleteMutate();
          }}
        >
          시트 삭제
        </Button>
      </div>

      <p className="text-sm">총 {Object.keys(groupedData).length}건</p>

      {getIsShipmentCompleteAll(items) && <p className="text-red-500 text-sm">출고되지 않은 주문건이 있습니다.</p>}

      <div className="flex flex-col gap-6 text-sm">
        {isLoading && <Spinner label="now loading..." />}

        {Object.entries(groupedData).map(([orderNumber, items], index) => {
          const { buyerName, weight, localShippingCost, globalShippingCost } = items[0];

          const invalidInvoice = items
            .filter(
              ({ product: { invoiceCode, invoicePrice, invoiceTitle } }) =>
                !invoiceCode && !invoicePrice && !invoiceTitle
            )
            .map(({ productName }) => productName);

          return (
            <Card key={orderNumber}>
              <CardHeader className="flex flex-col items-start">
                <p className="text-blue-600">#{index + 1}</p>
                <p>주문 번호 : {orderNumber}</p>
                <p className="font-bold">{buyerName}</p>
              </CardHeader>

              <CardBody className="flex flex-col gap-4">
                <Table
                  removeWrapper
                  aria-label="sheet-table"
                  topContent={
                    invalidInvoice.length > 0 && (
                      <div>
                        <p className="text-red-500">미입력된 인보이스 항목이 존재합니다.</p>
                        <p>{invalidInvoice.join(", ")}</p>
                      </div>
                    )
                  }
                >
                  <TableHeader
                    columns={[
                      { key: "productOrderNumber", label: "상품 주문 번호" },
                      { key: "productName", label: "상품명" },
                      { key: "optionInfo", label: "옵션" },
                      { key: "quantity", label: "수량" },
                      { key: "trackingNumber", label: "송장번호" },
                      { key: "productPrice", label: "구입 가격" },
                      { key: "totalShippingCost", label: "수령 배송비" },
                      { key: "isShipmentComplete", label: "출고 상태" },
                      { key: "shippingBundleNumber", label: "배송묶음" },
                    ]}
                  >
                    {(column) => (
                      <TableColumn key={column.key} className=" overflow">
                        {column.label}
                      </TableColumn>
                    )}
                  </TableHeader>

                  <TableBody items={items}>
                    {({
                      productOrderNumber,
                      productName,
                      product,
                      optionInfo,
                      trackingNumber,
                      quantity,
                      productPrice,
                      status,
                      shippingBundleNumber,
                      totalShippingCost,
                    }) => {
                      return (
                        <TableRow key={productOrderNumber}>
                          <TableCell>{productOrderNumber}</TableCell>

                          <TableCell className="flex gap-4 items-center whitespace-nowrap">
                            <Image
                              src={product.mainImage}
                              width={60}
                              height={60}
                              alt={productName}
                              radius="sm"
                              className="min-h-[60px] min-w-[60px] object-cover"
                            />
                            <Link href={`/product/${product.id}`} target="_blank" className="text-blue-500">
                              {productName}
                            </Link>
                          </TableCell>

                          <TableCell className="whitespace-nowrap">{optionInfo ?? "-"}</TableCell>

                          <TableCell>
                            <span
                              className={clsx("px-1", {
                                "text-warning-700": quantity > 1,
                                "bg-warning/20": quantity > 1,
                              })}
                            >
                              {quantity}
                            </span>
                          </TableCell>

                          <TableCell>{trackingNumber ?? "-"}</TableCell>

                          <TableCell>
                            <ProductPriceForm
                              sheetId={sheetId}
                              productOrderNumber={productOrderNumber}
                              defaultPrice={productPrice}
                              placeholderPrice={product.price}
                            />
                          </TableCell>

                          <TableCell>
                            <ShippingPriceForm
                              sheetId={sheetId}
                              productOrderNumber={productOrderNumber}
                              defaultPrice={totalShippingCost}
                              placeholderPrice={product.price}
                            />
                          </TableCell>

                          <TableCell>
                            <Button
                              size="sm"
                              color="success"
                              variant="flat"
                              onPress={() => updateShipmentComplete([productOrderNumber])}
                              isDisabled={status === "shipmentCompleted" || status === "packingComplete"}
                            >
                              포장
                            </Button>
                          </TableCell>

                          <TableCell>{shippingBundleNumber}</TableCell>
                        </TableRow>
                      );
                    }}
                  </TableBody>
                </Table>
              </CardBody>

              <CardFooter className="flex flex-col gap-2 items-start">
                <UpdateWeightForm
                  sheetId={sheetId}
                  itemsLength={items.length}
                  orderNumber={orderNumber}
                  defaultValues={{
                    weight,
                    localShippingCost,
                    globalShippingCost,
                  }}
                />

                <div className="w-full flex justify-end"></div>
              </CardFooter>
            </Card>
          );
        })}
      </div>
    </Wrapper>
  );
}
