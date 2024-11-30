import { CATEGORY_CODE } from "@/constants/categoryCode";
import { BreadcrumbItem, Breadcrumbs } from "@nextui-org/react";
import { useEffect, useState } from "react";

export const NestingSelector = ({ onChange, selectedId }: { onChange?: (id: number) => void; selectedId?: number }) => {
  const [selectCategory, setSelectCategory] = useState<string[]>([]);

  // 초기 ID를 기반으로 경로를 설정하는 함수
  const initializeCategoryPath = (id: number) => {
    const target = CATEGORY_CODE.find((item) => item.id === id);
    if (target) {
      const initialPath = [target.primary, target.secondary, target.third, target.fourth].filter(
        (category) => category
      ); // 빈 문자열 제거
      setSelectCategory(initialPath);
    }
  };

  const getNextCategories = (categoryPath: string[]) => {
    return CATEGORY_CODE.filter((item) => {
      return (
        (!categoryPath[0] || item.primary === categoryPath[0]) &&
        (!categoryPath[1] || item.secondary === categoryPath[1]) &&
        (!categoryPath[2] || item.third === categoryPath[2])
      );
    });
  };

  const updateCategory = (category: string, level: number) => {
    const updatedCategoryPath = [...selectCategory.slice(0, level), category];
    const nextCategories = getNextCategories(updatedCategoryPath);

    // 마지막 레벨 또는 단일 선택의 경우 ID 반환
    if (level === 3 || (level === 2 && nextCategories.length === 1) || (level === 1 && nextCategories.length === 1)) {
      onChange && onChange(nextCategories[0].id);
    }

    setSelectCategory(updatedCategoryPath);
  };

  const renderCategoryLevel = (categoryPath: string[], level: number) => {
    const currentCategories = getNextCategories(categoryPath);

    if (currentCategories.length === 0) {
      return <div className="py-2 px-4 text-gray-500">No categories available</div>;
    }

    const categoryNames = Array.from(
      new Set(
        currentCategories.map((item) =>
          level === 0 ? item.primary : level === 1 ? item.secondary : level === 2 ? item.third : item.fourth
        )
      )
    );

    if (categoryNames.length > 1)
      return (
        <div className="flex flex-col items-start">
          {categoryNames.map((name) => (
            <button
              key={name || "empty"}
              type="button"
              className={`text-start py-2 px-3 w-full ${
                selectCategory[level] === name ? "bg-blue-100" : "hover:bg-gray-100"
              }`}
              onClick={() => updateCategory(name || "", level)}
            >
              {name}
            </button>
          ))}
        </div>
      );
  };

  // 초기 ID를 설정
  useEffect(() => {
    if (selectedId) {
      initializeCategoryPath(selectedId);
    }
  }, [selectedId]);

  return (
    <div className="border">
      <div className="flex items-center px-4 h-[42px] border-b-1">
        <Breadcrumbs>
          {selectCategory.map((category, index) => (
            <BreadcrumbItem key={index}>{category}</BreadcrumbItem>
          ))}
        </Breadcrumbs>
      </div>

      <div className="grid grid-cols-4 max-h-[300px] overflow-hidden">
        {Array.from({ length: selectCategory.length + 1 }).map((_, level) => (
          <div key={level} className="overflow-y-auto h-[300px]">
            {renderCategoryLevel(selectCategory.slice(0, level), level)}
          </div>
        ))}
      </div>
    </div>
  );
};
