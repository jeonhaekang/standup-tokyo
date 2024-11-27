"use client";

import { useMounted } from "@/hooks/useMounted";
import { Switch } from "@nextui-org/react";
import { useTheme } from "next-themes";

export const ThemeSwitch = () => {
  const { theme, setTheme } = useTheme();

  const [mounted] = useMounted();

  if (!mounted) return null;

  return (
    <Switch
      size="sm"
      color="primary"
      defaultSelected={theme === "light"}
      onValueChange={(value) => setTheme(value ? "light" : "dark")}
    />
  );
};
