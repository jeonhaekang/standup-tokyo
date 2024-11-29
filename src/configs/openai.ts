import { OpenAI } from "openai";

export const openai = new OpenAI({
  apiKey: process.env.NEXT_PUBLIC_GPT_API_KEY,
  dangerouslyAllowBrowser: true,
});
