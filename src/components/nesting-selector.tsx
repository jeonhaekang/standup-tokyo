import { CATEGORY_CODE } from "@/constants/categoryCode";
import { BreadcrumbItem, Breadcrumbs, Button } from "@nextui-org/react";
import { forwardRef, useEffect, useImperativeHandle, useState } from "react";

// eslint-disable-next-line react/display-name
export const NestingSelector = forwardRef(
  ({ onChange, selectedId }: { onChange?: (id: number) => void; selectedId?: string | null }, ref) => {
    const [selectCategory, setSelectCategory] = useState<string[]>([]);
    const [searchQuery, setSearchQuery] = useState<string>("");
    const [searchResults, setSearchResults] = useState<(typeof CATEGORY_CODE)[number][]>([]);

    // 초기 ID를 기반으로 경로를 설정하는 함수
    const initializeCategoryPath = (id: string) => {
      const target = CATEGORY_CODE.find((item) => item.id === Number(id));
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
        if (onChange) {
          const result = nextCategories.find((_category) =>
            Object.values(_category).find((value) => value === category)
          );
          onChange(result?.id as number);
        }
      }

      setSelectCategory(updatedCategoryPath);
    };

    const handleSearch = () => {
      const results = CATEGORY_CODE.filter(
        (item) =>
          item.primary.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.secondary.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.third.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.fourth.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setSearchResults(results);
    };

    const handleSearchResultClick = (item: (typeof CATEGORY_CODE)[number]) => {
      const path = [item.primary, item.secondary, item.third, item.fourth].filter((category) => category);
      setSelectCategory(path);
      setSearchQuery(""); // 검색어 초기화
      setSearchResults([]); // 검색 결과 초기화

      if (onChange) {
        onChange(item.id);
      }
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

      return (
        <div className="flex flex-col items-start">
          {categoryNames.map((name) => (
            <button
              key={name || "empty"}
              type="button"
              className={`text-start py-2 px-3 w-full text-sm ${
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

    // 외부에서 사용할 수 있는 메서드를 정의
    useImperativeHandle(ref, () => ({
      resetCategory: () => setSelectCategory([]), // 카테고리 선택 초기화
      search: (query: string) => {
        setSearchQuery(query);
        handleSearch();
      },
    }));

    // 초기 ID를 설정
    useEffect(() => {
      if (selectedId) {
        initializeCategoryPath(selectedId);
      }
    }, [selectedId]);

    return (
      <div className="border">
        {/* Breadcrumb */}
        <div className="flex items-center px-4 h-[42px] border-b-1">
          <Breadcrumbs>
            {selectCategory.map((category, index) => (
              <BreadcrumbItem key={index}>{category}</BreadcrumbItem>
            ))}
          </Breadcrumbs>
        </div>

        {/* 카테고리 렌더링 */}
        <div className="grid grid-cols-4 max-h-[300px] overflow-hidden">
          {Array.from({ length: selectCategory.length + 1 }).map((_, level) => (
            <div key={level} className="overflow-y-auto h-[300px]">
              {renderCategoryLevel(selectCategory.slice(0, level), level)}
            </div>
          ))}
        </div>

        <div className="flex border-t-1">
          <input
            type="text"
            value={searchQuery}
            placeholder="검색어를 입력해주세요."
            className="w-full p-2 border-none rounded text-sm outline-none"
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleSearch();
              }
            }}
            onChange={(e) => setSearchQuery(e.target.value)}
          />

          <Button type="button" color="primary" variant="flat" className="rounded-none" onPress={handleSearch}>
            검색
          </Button>
        </div>

        {/* 검색 결과 */}
        {searchResults.length > 0 && (
          <ul className="border-t-1 max-h-[200px] overflow-y-scroll">
            {searchResults.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => handleSearchResultClick(item)}
                  className="block w-full text-left py-2 px-3 hover:bg-gray-100 text-sm"
                >
                  {`${item.primary} > ${item.secondary} > ${item.third} > ${item.fourth}`.replace(/ > $/, "")}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  }
);
