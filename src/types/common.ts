import { Database } from "./supabase";

type Update<T> = (prevState: T) => Partial<T>;
export type SetImmutableState<T> = (update: Partial<T> | Update<T>) => void;

export type Tables = Database["public"]["Tables"];
export type OptionTable = Tables["productOptions"];
