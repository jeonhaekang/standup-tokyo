"use client";

import { AspectImage } from "@/components/AspectImage";
import { closestCenter, DndContext, DragEndEvent } from "@dnd-kit/core";
import { arrayMove, SortableContext, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { Button } from "@nextui-org/react";
import { useState } from "react";
import { BiSolidBookmarkStar, BiSolidImageAlt } from "react-icons/bi";
import { useProduct } from "../content";
import { ContainerForm } from "./container-form";

export const ThumbnailForm = () => {
  const { product, form } = useProduct();

  const { mainImage, subImages } = product;

  const _subImages = subImages?.split("\n") ?? [];
  const [images, setImages] = useState([mainImage, ..._subImages]);

  // 이미지 삭제 함수
  const handleDelete = (url: string) => {
    const newImages = images.filter((image) => image !== url);

    // 상태 업데이트
    setImages(newImages);

    // 메인 이미지와 서브 이미지 업데이트
    form.setValue("mainImage", newImages[0]);
    form.setValue("subImages", newImages.slice(1).join("\n"));
  };

  // 드래그가 끝난 후 실행
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    // 드롭 위치가 유효하지 않으면 아무 작업도 수행하지 않음
    if (!over || active.id === over.id) {
      return;
    }

    const oldIndex = images.findIndex((image) => image === active.id);
    const newIndex = images.findIndex((image) => image === over.id);

    // 배열 순서 변경
    const newImages = arrayMove(images, oldIndex, newIndex);
    setImages(newImages);

    // 메인 이미지와 서브 이미지 업데이트
    form.setValue("mainImage", newImages[0]);
    form.setValue("subImages", newImages.slice(1).join("\n"));
  };

  return (
    <ContainerForm>
      <DndContext
        collisionDetection={closestCenter} // 드래그된 요소와 가장 가까운 대상 감지
        onDragEnd={handleDragEnd} // 드래그 종료 시 실행
      >
        <SortableContext
          items={images} // 드래그 가능한 항목
          strategy={verticalListSortingStrategy} // 정렬 전략
        >
          <div className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-4">
            {images.map((url, index) => (
              <SortableImage
                key={url}
                id={url}
                url={url}
                isMain={url === images[0]} // 첫 번째 이미지를 메인으로 처리
                isThumbnail={index < 9}
                onDelete={() => handleDelete(url)} // 삭제 핸들러 전달
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>
    </ContainerForm>
  );
};

// 개별 이미지를 드래그 가능하게 설정
const SortableImage = ({
  id,
  url,
  isMain,
  isThumbnail,
  onDelete,
}: {
  id: string;
  url: string;
  isMain: boolean;
  isThumbnail: boolean;
  onDelete: () => void;
}) => {
  const [showButtons, setShowButtons] = useState(false);

  const { attributes, listeners, setNodeRef } = useSortable({ id });

  return (
    <div
      className="relative"
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      onMouseEnter={() => setShowButtons(true)}
      onMouseLeave={() => setShowButtons(false)}
    >
      <div className="absolute right-2 top-2 flex gap-2">
        {isThumbnail && (
          <div className="bg-purple-300/30 p-2 z-30 rounded-lg text-purple-600/70">
            <BiSolidImageAlt />
          </div>
        )}

        {isMain && (
          <div className="bg-blue-300/30 p-2 z-30 rounded-lg text-blue-600/70">
            <BiSolidBookmarkStar />
          </div>
        )}
      </div>

      <AspectImage src={url} alt="product-image" />

      {showButtons && !isMain && (
        <div className="absolute bottom-2 w-full flex flex-col gap-2 px-2">
          <Button
            size="sm"
            color="danger"
            className="opacity-70"
            onPress={() => {
              if (confirm("이미지를 삭제하시겠습니까?")) onDelete();
            }}
          >
            이미지 삭제
          </Button>
        </div>
      )}
    </div>
  );
};
