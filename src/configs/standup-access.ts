import type { User } from "@supabase/supabase-js";

export const isStandupAdmin = (user: User | null | undefined): boolean =>
  !!user && (user.app_metadata?.standup_admin === true || user.app_metadata?.standup_admin === "true");
