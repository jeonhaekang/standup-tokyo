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

      if (String(value) === "true") {
        paramValues[param] = true;
      } else if (String(value) === "false") {
        paramValues[param] = false;
      } else {
        paramValues[param] = value;
      }
    });
    return paramValues;
  }, [params, searchParams]);

  const updateSearchParams = (key: string, value: string | boolean) => {
    const params = new URLSearchParams(searchParams.toString());

    if (value) {
      params.set(key, String(value));
    } else {
      params.delete(key);
    }
    router.push(`${pathname}?${params.toString()}`);
  };

  return [getParamValues(), updateSearchParams] as const;
};
