import { Database } from "./supabase";

type Update<T> = (prevState: T) => Partial<T>;
export type SetImmutableState<T> = (update: Partial<T> | Update<T>) => void;

export type Tables = Database["public"]["Tables"];
export type ProductTable = Database["public"]["Tables"]["products"];
export type OptionTable = Tables["productOptions"];

export interface NaverProductUpload {
  categoryCode: string;
  title: string;
  status: "신상품" | "중고상품";
  price: string;
  taxStatus: "과세상품" | "면세상품" | "영세싱품";
  inventoryCount: string; // 옵션이 단독형일 경우 필수
  option: {
    status: "단독형" | "조합형";
    name: string; //줄바꿈으로 구분 (사이즈, 컬러)
    values: string; //옵션명은 줄바꿈으로 구분하며 옵션값은 콤마로 구분 (S,M,L)
    inventoryCount?: string; //옵션이 조합형인 경우 필수
  };
  mainImage: string;
  subImages: string; //줄바꿈으로 구분
  description: string; //외부 이미지 링크 첨부 가능
  brand: string;
  originCode: string;
  importCompany: string;
  delivery: {
    type: "택배, 소포, 등기" | "직접배송(화물배달)";
    code: string;
    option: "무료" | "조건부 무료" | "유료" | "수량별" | "구간별";
    price: string;
    paymentType: "착불" | "선결제";
    returnPrice: string;
    exchangePrice: string;
  };
  as: {
    phone: string;
    description: string;
  };
}
