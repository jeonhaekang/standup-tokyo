import { Database } from "./supabase";

export type Tables = Database["public"]["Tables"];
export type OptionTable = Tables["productOptions"];
