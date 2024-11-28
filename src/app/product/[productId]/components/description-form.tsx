"use client";

import { Button } from "@nextui-org/react";
import dynamic from "next/dynamic";
import { useState } from "react";
import "react-quill/dist/quill.snow.css";
import { useProduct } from "../content";
const ReactQuill = dynamic(() => import("react-quill"), { ssr: false });

const modules = {
  toolbar: [
    // 스타일
    [{ header: [1, 2, 3, 4, 5, 6, false] }], // 헤더

    // 텍스트 꾸미기
    ["bold", "italic", "underline", "strike"], // 굵게, 기울임, 밑줄, 취소선
    [{ color: [] }, { background: [] }], // 텍스트 색상, 배경색
    [{ script: "sub" }, { script: "super" }], // 아래첨자, 위첨자
    ["blockquote", "code-block"], // 인용구, 코드 블록

    // 리스트 및 정렬
    [{ list: "ordered" }, { list: "bullet" }], // 순서 리스트, 점 리스트
    [{ indent: "-1" }, { indent: "+1" }], // 들여쓰기, 내어쓰기
    [{ align: [] }], // 텍스트 정렬

    // 삽입
    ["link", "image"], // 링크, 이미지, 비디오

    // 기타
    ["clean"], // 포맷 초기화
  ],
};

export const DescriptionForm = () => {
  const {
    product: { description, translatedDescription },
  } = useProduct();

  const [value, setValue] = useState(translatedDescription ?? description);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-2">
        <Button variant="flat" color="primary">
          저장하기
        </Button>

        <Button variant="flat">미리보기</Button>
      </div>

      <div>
        <ReactQuill value={value} onChange={setValue} modules={modules} className="h-[calc(100vh-300px)]" />
      </div>
    </div>
  );
};
