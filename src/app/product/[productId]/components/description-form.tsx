"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import "react-quill/dist/quill.snow.css";
import { useProduct } from "../content";
const ReactQuill = dynamic(() => import("react-quill"), { ssr: false });

export const DescriptionForm = () => {
  const {
    product: { descriptions },
  } = useProduct();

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

  const [value, setValue] = useState(descriptions.map(({ description }) => description).join(""));

  return <ReactQuill value={value} onChange={setValue} modules={modules} />;
};
