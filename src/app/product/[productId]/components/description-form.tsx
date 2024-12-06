"use client";

import { openai } from "@/configs/openai";
import { Button, Checkbox } from "@nextui-org/react";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "react-toastify";
import { useProduct } from "../content";
import { ContainerForm } from "./container-form";
import { Editor } from "./editor";

const defaultPrompt =
  "이 문서를 한국어로 번역해주세요, 쇼핑몰에 설명글로 사용될 예정이에요. 빈 태그를 모두 <br/>태그로 처리해주세요. 줄바뀜은 <br/>로 처리해주세요. 어투는 친절하게 해주세요.";
const friendlyPrompt = `${defaultPrompt} 친근하게 번역하지만 존댓말을 사용하면 좋겠어요. ios이모지를 적극적으로 사용해주면 좋을 것 같아요.`;

export const DescriptionForm = () => {
  const {
    product: { description, originDescription },
    form: { setValue },
  } = useProduct();

  const [useFriendly, setUseFriendly] = useState(false);

  const { mutate: createTableToGPT, isLoading: isTableLoading } = useMutation({
    mutationFn: async (content: string) => {
      const { choices } = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content:
              "데이터 한국어로 변환 후, <table/> 태그를 사용해서 변환해주세요, 데이터가 이미 테이블이거나 여러개의 테이블의 혼합일 경우 하나의 테이블로 혼합해주세요.",
          },
          { role: "user", content },
        ],
      });

      return choices[0].message.content;
    },
    onSuccess: (translated) => {
      setValue("description", `${description} <br/> ${translated}`);
      toast("변환에 성공하였습니다.", { type: "success" });
    },
    onError: () => toast("변환에 실패하였습니다.", { type: "error" }),
  });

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
          isLoading={isTableLoading}
          onPress={() => {
            const content = prompt("내용을 입력해주세요.");
            if (content) createTableToGPT(content);
          }}
        >
          테이블 전환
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

      <ContainerForm className="grid grid-cols-2 gap-4">
        <Editor
          content={originDescription}
          onUpdate={({ editor }) => {
            console.log(editor.getHTML());

            setValue("originDescription", editor.getHTML());
          }}
        />

        <Editor content={description ?? ""} onUpdate={({ editor }) => setValue("description", editor.getHTML())} />
      </ContainerForm>
    </div>
  );
};
