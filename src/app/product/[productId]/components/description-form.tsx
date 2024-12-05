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
  "이 문서를 한국어로 번역해주세요, 쇼핑몰에 설명글로 사용될 예정이에요. 그리고 head태그를 모두 p태그로 변경해주세요. 줄바뀜은 <br/>로 처리해주세요. 어투는 친절하게 해주세요.";
const friendlyPrompt = `${defaultPrompt} 친근하게 번역하지만 존댓말을 사용하면 좋겠어요. ios이모지를 적극적으로 사용해주면 좋을 것 같아요.`;

export const DescriptionForm = () => {
  const {
    product: { description, originDescription },
    form: { setValue },
  } = useProduct();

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

      <ContainerForm className="grid grid-cols-2 gap-4">
        <Editor
          content={originDescription}
          onUpdate={({ editor }) => setValue("originDescription", editor.getHTML())}
        />

        <Editor content={description} onUpdate={({ editor }) => setValue("description", editor.getHTML())} />
      </ContainerForm>
    </div>
  );
};
