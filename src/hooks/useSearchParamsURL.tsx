import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";

type SearchParams = {
  [key: string]: string | boolean | null;
};

export const useSearchParamsURL = (params: string[]) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();

  const getParamValues = useCallback((): SearchParams => {
    const paramValues: SearchParams = {};
    params.forEach((param) => {
      const value = searchParams.get(param);
      paramValues[param] = value;
    });
    return paramValues;
  }, [params, searchParams]);

  const updateSearchParams = (updates: Record<string, string | boolean | null>) => {
    const params = new URLSearchParams(searchParams.toString());

    Object.entries(updates).forEach(([key, value]) => {
      if (value === null || value === undefined || value === "") {
        params.delete(key);
      } else {
        params.set(key, String(value));
      }
    });

    router.push(`${pathname}?${params.toString()}`);
  };

  return [getParamValues(), updateSearchParams] as const;
};
