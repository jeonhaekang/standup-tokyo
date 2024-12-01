"use client";

import { closestCenter, DndContext, DragEndEvent } from "@dnd-kit/core";
import { arrayMove, SortableContext, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { useState } from "react";

import { AspectImage } from "@/components/AspectImage";
import { useProduct } from "../content";

export const ThumbnailForm = () => {
  const {
    product: { mainImage, subImages },
    form,
  } = useProduct();

  const _subImages = subImages?.split("\n") ?? [];
  const [images, setImages] = useState([mainImage, ..._subImages]);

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
    <DndContext
      collisionDetection={closestCenter} // 드래그된 요소와 가장 가까운 대상 감지
      onDragEnd={handleDragEnd} // 드래그 종료 시 실행
    >
      <SortableContext
        items={images} // 드래그 가능한 항목
        strategy={verticalListSortingStrategy} // 정렬 전략
      >
        <div className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-4">
          {images.map((url) => (
            <SortableImage key={url} id={url} url={url} />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
};

// 개별 이미지를 드래그 가능하게 설정
const SortableImage = ({ id, url }: { id: string; url: string }) => {
  const { attributes, listeners, setNodeRef } = useSortable({ id });

  return (
    <div ref={setNodeRef} {...attributes} {...listeners}>
      <AspectImage src={url} alt="product-image" />
    </div>
  );
};
