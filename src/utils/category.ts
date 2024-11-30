import { CATEGORY_CODE } from "@/constants/categoryCode";

interface NestedStructure {
  [primary: string]: {
    [secondary: string]: {
      [third: string]: string[];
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
  if (!acc[item.primary][item.secondary][item.third]) {
    acc[item.primary][item.secondary][item.third] = [];
  }
  if (!acc[item.primary][item.secondary][item.third].includes(item.fourth)) {
    acc[item.primary][item.secondary][item.third].push(item.fourth);
  }
  return acc;
}, {} as NestedStructure);
