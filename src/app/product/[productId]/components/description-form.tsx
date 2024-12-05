"use client";

import { openai } from "@/configs/openai";
import { Button, Checkbox } from "@nextui-org/react";
import { useMutation } from "@tanstack/react-query";
import dynamic from "next/dynamic";
import { useState } from "react";
import { BiClipboard } from "react-icons/bi";
import "react-quill/dist/quill.snow.css";
import { toast } from "react-toastify";
import { useProduct } from "../content";
import { ContainerForm } from "./container-form";

const ReactQuill = dynamic(() => import("react-quill"), { ssr: false });

const defaultPrompt =
  "이 문서를 한국어로 번역해주세요, 쇼핑몰에 설명글로 사용될 예정이에요. 그리고 head태그를 모두 p태그로 변경해주세요. 줄바뀜은 <br/>로 처리해주세요. 어투는 친절하게 해주세요.";
const friendlyPrompt = `${defaultPrompt} 친근하게 번역하지만 존댓말을 사용하면 좋겠어요. ios이모지를 적극적으로 사용해주면 좋을 것 같아요.`;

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
    product: { description, originDescription },
    form: { setValue },
  } = useProduct();

  console.log(originDescription);

  const [useFriendly, setUseFriendly] = useState(false);

  const { mutate: translateToGPTMutate, isLoading: isGPTLoading } = useMutation({
    mutationFn: async () => {
      const { choices } = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: useFriendly ? friendlyPrompt : defaultPrompt,
          },
          { role: "user", content: originDescription },
        ],
      });

      return choices[0].message.content;
    },
    onSuccess: (translated) => {
      setValue("description", translated);
      toast("번역에 성공하였습니다.", { type: "success" });
    },
    onError: () => toast("번역에 실패하였습니다.", { type: "error" }),
  });

  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-2">
        <Button
          variant="flat"
          color="primary"
          onClick={() => {
            const html = prompt("HTML문서를 입력해주세요.");
            if (html) setValue("originDescription", `${originDescription} ${html}`);
          }}
        >
          HTML문서 추가
        </Button>

        <div className="flex gap-2">
          <Button variant="flat" color="secondary" isLoading={isGPTLoading} onPress={() => translateToGPTMutate()}>
            GPT번역
          </Button>

          <Checkbox isSelected={useFriendly} onChange={({ target: { checked } }) => setUseFriendly(checked)} size="sm">
            친근한 번역
          </Checkbox>
        </div>
      </div>

      <ContainerForm className="grid grid-cols-2 gap-4 h-[calc(100vh-300px)]">
        <ReactQuill
          modules={modules}
          value={originDescription}
          onChange={(value) => setValue("originDescription", value)}
        />

        <div className="relative">
          {ReactQuill && (
            <button
              type="button"
              className="absolute top-[6px] right-[6px]  bg-gray-200/50 hover:bg-gray-500/50 p-2 rounded-lg text-gray-600 hover:text-gray-800 transition"
              onClick={async () => {
                if (description) {
                  await navigator.clipboard.writeText(description);
                  toast("복사하였습니다!", { type: "success" });
                } else {
                  toast("설명글을 입력해주세요.", { type: "error" });
                }
              }}
            >
              <BiClipboard />
            </button>
          )}
          <ReactQuill
            modules={modules}
            className="h-full"
            value={description}
            onChange={(value) => setValue("description", value)}
          />
        </div>
      </ContainerForm>
    </div>
  );
};
