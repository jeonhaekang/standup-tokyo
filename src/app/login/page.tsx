"use client";

import { supabase } from "@/configs/supabase";
import { isStandupAdmin } from "@/configs/standup-access";
import { Button, Card, CardBody, Input } from "@nextui-org/react";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";

interface Account {
  email: string;
  password: string;
}

export default function Login() {
  const router = useRouter();
  const { register, handleSubmit } = useForm<{ email: string; password: string }>();

  const { mutate: loginMutate } = useMutation({
    mutationFn: async (account: Account) => {
      const { data, error } = await supabase.auth.signInWithPassword(account);
      if (error) throw error;
      if (!isStandupAdmin(data.user)) {
        await supabase.auth.signOut();
        throw new Error("관리자 계정이 아닙니다.");
      }
    },
    onSuccess: () => {
      router.replace("/");
      router.refresh();
    },
    onError: () => toast("로그인 실패", { type: "error" }),
  });

  return (
    <div className="flex justify-center items-center w-screen h-screen">
      <Card>
        <CardBody>
          <form className="w-[400px] flex flex-col gap-4" onSubmit={handleSubmit((account) => loginMutate(account))}>
            <Input
              isRequired
              label="이메일"
              labelPlacement="outside"
              placeholder="이메일을 입력해주세요."
              {...register("email", { required: true })}
            />
            <Input
              type="password"
              isRequired
              label="비밀번호"
              labelPlacement="outside"
              placeholder="비밀번호를 입력해주세요."
              {...register("password", { required: true })}
            />
            <Button type="submit" color="primary">
              로그인
            </Button>
          </form>
        </CardBody>
      </Card>
    </div>
  );
}
