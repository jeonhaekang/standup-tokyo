import { MutableRefObject, useEffect, useRef, useState } from "react";

export const useElementSize = (): {
  ref: MutableRefObject<HTMLDivElement | null>;
  size: { width: number; height: number };
} => {
  const ref = useRef<HTMLDivElement | null>(null); // ref 초기값은 null
  const [size, setSize] = useState<{ width: number; height: number }>({ width: 0, height: 0 });

  useEffect(() => {
    const updateSize = () => {
      if (ref.current) {
        const { offsetWidth, offsetHeight } = ref.current;
        setSize({ width: offsetWidth, height: offsetHeight });
      }
    };

    updateSize();

    window.addEventListener("resize", updateSize);
    return () => {
      window.removeEventListener("resize", updateSize);
    };
  }, []);

  return { ref, size };
};
