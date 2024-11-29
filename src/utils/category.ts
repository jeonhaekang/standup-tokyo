import { CATEGORY_CODE } from "@/constants/categoryCode";

interface NestedStructure {
  [primary: string]: {
    [secondary: string]: {
      [thired: string]: string[];
    };
  };
}

export const CATEGORY_CODE_MAP: NestedStructure = CATEGORY_CODE.reduce((acc, item) => {
  if (!acc[item.primary]) {
    acc[item.primary] = {};
  }
  if (!acc[item.primary][item.secondary]) {
    acc[item.primary][item.secondary] = {};
  }
  if (!acc[item.primary][item.secondary][item.thired]) {
    acc[item.primary][item.secondary][item.thired] = [];
  }
  if (!acc[item.primary][item.secondary][item.thired].includes(item.fourth)) {
    acc[item.primary][item.secondary][item.thired].push(item.fourth);
  }
  return acc;
}, {} as NestedStructure);
