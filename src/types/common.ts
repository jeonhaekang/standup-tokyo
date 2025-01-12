import { Database } from "./supabase";

type Update<T> = (prevState: T) => Partial<T>;
export type SetImmutableState<T> = (update: Partial<T> | Update<T>) => void;

export type Tables = Database["public"]["Tables"];
export type ProductTable = Database["public"]["Tables"]["products"];
export type OrderTable = Database["public"]["Tables"]["orders"];

export type SupabaseEnums = Database["public"]["Enums"];

export interface NaverProductUpload {
  categoryCode: string;
  title: string;
  status: "신상품" | "중고상품";
  price: string;
  taxStatus: "과세상품" | "면세상품" | "영세싱품";
  inventoryCount?: string; // 옵션이 단독형일 경우 필수
  optionStatus: "단독형" | "조합형";
  optionName: string;
  optionValues: string;
  optionInventoryCount?: string;
  mainImage: string;
  subImages: string; //줄바꿈으로 구분
  description: string; //외부 이미지 링크 첨부 가능
  brand: string;
  originCode: string;
  importCompany: string;
  deliveryType: "택배, 소포, 등기" | "직접배송(화물배달)";
  deliveryCode: string;
  deliveryOption: "무료" | "조건부 무료" | "유료" | "수량별" | "구간별";
  deliveryPrice: string;
  deliveryPaymentType: "착불" | "선결제";
  deliveryReturnPrice: string;
  deliveryExchangePrice: string;
  AsPhone: string;
  AsDescription: string;
}

export type ProductFormType = Omit<ProductTable["Insert"], "mainImage" | "subImages"> & { images: FileList };

export interface NaverOrderSheet {
  개인통관고유부호: string;
  결제수단: string;
  결제위치: string;
  결제일: number; // Excel 날짜 형식 (45656.70532407408)
  구매자ID: string;
  구매자명: string;
  구매자연락처: string;
  기본배송지: string;
  네이버페이주문관리수수료: number;
  매출연동수수료: number;
  매출연동수수료유입경로: string;
  반품안심케어: string;
  발송기한: number; // Excel 날짜 형식 (45660.99998842593)
  발송일: number; // Excel 날짜 형식 (45656.72127314815)
  발주확인일: number; // Excel 날짜 형식 (45656.71010416667)
  배송방법: string;
  배송방법_구매자요청: string;
  배송비묶음번호: string;
  배송비유형: string;
  배송비할인액: number;
  배송비합계: number;
  배송비형태: string;
  배송속성: string;
  상세배송지: string;
  상품가격: number;
  상품명: string;
  상품번호: string;
  상품종류: string;
  상품주문번호: string;
  수량: number;
  수량클레임여부: string;
  수취인명: string;
  수취인연락처1: string;
  옵션가격: number;
  옵션정보: string;
  우편번호: string;
  정산예정금액: number;
  제주도서추가배송비: number;
  주문번호: string;
  주문상태: string;
  주문세부상태: string;
  주문일시: number; // Excel 날짜 형식 (45656.70520833333)
  최종상품별총주문금액: number;
  최종상품별할인액: number;
  최초상품별총주문금액: number;
  최초상품별할인액: number;
  출고지: string;
  택배사: string;
  통합배송지: string;
  판매자부담할인액: number;
  판매채널: string;
}
