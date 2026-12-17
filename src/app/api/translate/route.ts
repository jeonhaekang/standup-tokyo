import { NextResponse } from "next/server";
import OpenAI from "openai";
import { createSupabaseServerClient } from "@/configs/supabase-server";
import { isStandupAdmin } from "@/configs/standup-access";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!isStandupAdmin(user)) return NextResponse.json({ error: "관리자 로그인이 필요합니다." }, { status: 403 });
  if (!process.env.OPENAI_API_KEY) {
    return NextResponse.json({ error: "서버의 GPT API 연결이 설정되지 않았습니다." }, { status: 503 });
  }
  try {
    const body = await request.json();
    const { model, messages } = body ?? {};
    if (!["gpt-4o", "gpt-4o-mini"].includes(model) ||
        !Array.isArray(messages) || messages.length !== 2 ||
        messages[0]?.role !== "system" || messages[1]?.role !== "user" ||
        messages.some(message => typeof message?.content !== "string") ||
        messages.reduce((total, message) => total + message.content.length, 0) > 40000) {
      return NextResponse.json({ error: "번역 요청 형식 또는 길이 제한을 확인해 주세요." }, { status: 400 });
    }
    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const result = await client.chat.completions.create({
      model,
      messages: [
        { role: "system", content: messages[0].content },
        { role: "user", content: messages[1].content },
      ],
      max_tokens: 4096,
    });
    return NextResponse.json({ choices: [{ message: { content: result.choices[0]?.message.content ?? null } }] });
  } catch {
    return NextResponse.json({ error: "GPT 처리에 실패했습니다." }, { status: 502 });
  }
}
