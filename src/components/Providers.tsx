"use client";

import { getConstants } from "@/apis/constants";
import { NextUIProvider } from "@nextui-org/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "next-themes";
import { createContext, PropsWithChildren, useContext } from "react";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

type Props = {
  constants: Awaited<ReturnType<typeof getConstants>>;
};

const queryClient = new QueryClient();

const ProviderContext = createContext<Props | null>(null);

export const Providers = ({ children, constants }: PropsWithChildren<Props>) => {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider attribute="class" defaultTheme="light">
        <NextUIProvider>
          <ProviderContext.Provider value={{ constants }}>{children}</ProviderContext.Provider>

          <ToastContainer pauseOnFocusLoss={false} autoClose={2000} />
        </NextUIProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
};

export const useProviders = () => {
  const context = useContext(ProviderContext);

  if (!context) {
    throw new Error("useProviders must be used within a Providers");
  }
  return context;
};
