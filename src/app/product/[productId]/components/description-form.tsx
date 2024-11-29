"use client";

import { updateProduct } from "@/apis/product";
import { openai } from "@/configs/openai";
import { Button, Card, CardBody, CardHeader, Checkbox } from "@nextui-org/react";
import { useMutation } from "@tanstack/react-query";
import "draft-js/dist/Draft.css";
import parse from "html-react-parser";
import { useState } from "react";
import { BiClipboard } from "react-icons/bi";

import dynamic from "next/dynamic";
import "react-quill/dist/quill.snow.css";
import { toast } from "react-toastify";
import { useProduct } from "../content";

const ReactQuill = dynamic(() => import("react-quill"), { ssr: false });

const defaultPrompt =
  "이 문서를 한국어로 번역해주세요, 쇼핑몰에 설명글로 사용될 예정이에요. 그리고 head태그를 모두 p태그로 변경해주세요. 줄바뀜은 <br/>로 처리해주세요.";
const friendlyPrompt = `${defaultPrompt} 친근하게 번역하지만 존댓말을 사용하면 좋겠어요. ios이모지를 적극적으로 사용해주면 좋을 것 같아요.`;

export const DescriptionForm = () => {
  const {
    product: { id, description, translatedDescription },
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
          { role: "user", content: description },
        ],
      });

      const translated = choices[0].message.content;
      setValue("translatedDescription", translated);

      await updateProduct({ id, product: { translatedDescription: translated } });
    },
    onSuccess: () => toast("번역에 성공하였습니다.", { type: "success" }),
    onError: () => toast("번역에 실패하였습니다.", { type: "error" }),
  });

  const _translatedDescription = translatedDescription ?? "번역된 설명글이 없습니다.";

  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-2">
        <Button variant="flat" color="primary">
          저장하기
        </Button>

        <Button variant="flat" color="secondary" isLoading={isGPTLoading} onPress={() => translateToGPTMutate()}>
          GPT번역
        </Button>

        <Checkbox isSelected={useFriendly} onChange={({ target: { checked } }) => setUseFriendly(checked)} size="sm">
          친근한 번역
        </Checkbox>
      </div>

      <div className="grid grid-cols-2 gap-4 h-[calc(100vh-300px)]">
        <Card shadow="sm">
          <CardBody className="p-0">
            <ReactQuill theme="bubble" value={description} onChange={(value) => setValue("description", value)} />
          </CardBody>
          {/* <CardBody>{parse(description)}</CardBody> */}
        </Card>

        <Card shadow="sm">
          <CardHeader className="p-0 relative">
            <button
              className="absolute top-4 right-4 bg-gray-200/50 hover:bg-gray-500/50 p-2 rounded-lg text-gray-600 hover:text-gray-800 transition"
              onClick={async () => {
                await navigator.clipboard.writeText(_translatedDescription);
                toast("복사하였습니다!", { type: "success" });
              }}
            >
              <BiClipboard />
            </button>
          </CardHeader>
          <CardBody>
            <div>{parse(_translatedDescription)}</div>
          </CardBody>
        </Card>
      </div>
    </div>
  );
};
