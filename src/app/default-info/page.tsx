import { getConstants } from "@/apis/constants";
import { Wrapper } from "@/components/Wrapper";

export const revalidate = 0;

export default async function DefaultInfo() {
  const { rate, deliveryPrice, margin } = await getConstants();

  return (
    <Wrapper title="기본 정보">
      <div className="p-4 text-sm flex flex-col gap-2">
        <p>
          현재 기본 값 <span className="text-red-500">*</span>
        </p>
        <p>환율 : {rate ? rate + "원" : "미설정"}</p>
        <p>마진율 : {margin ? margin + "%" : "미설정"}</p>
        <p>배송료 : {deliveryPrice ? deliveryPrice + "원" : "미설정"}</p>
      </div>
    </Wrapper>
  );
}
