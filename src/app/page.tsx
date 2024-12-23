"use client";

import { Wrapper } from "@/components/Wrapper";
import { supabase } from "@/configs/supabase";
import { getLocalTimeZone, now } from "@internationalized/date";
import {
  Button,
  DatePicker,
  Dropdown,
  DropdownItem,
  DropdownMenu,
  DropdownTrigger,
  Input,
  Spinner,
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableHeader,
  TableRow,
} from "@nextui-org/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import dayjs from "dayjs";
import Link from "next/link";
import { Key, useCallback } from "react";
import { NonUndefined, useForm } from "react-hook-form";
import { BiConfused, BiDotsVerticalRounded } from "react-icons/bi";
import { toast } from "react-toastify";

interface FormData {
  name: string;
  date: string;
  url: string;
  place: string;
}

export default function Home() {
  const queryClient = useQueryClient();

  const form = useForm<FormData>({ defaultValues: { date: now(getLocalTimeZone()).toDate().toISOString() } });

  const { data: schedules, isLoading } = useQuery({
    queryKey: ["schedule"],
    queryFn: async () => {
      const { data, error } = await supabase.from("schedule").select("*").order("date", { ascending: false });
      if (error) throw error;

      return data;
    },
  });

  const { mutate: insertScheduleMutate, isLoading: insertLoading } = useMutation({
    mutationFn: async (data: FormData) => {
      const { error } = await supabase.from("schedule").insert(data);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["schedule"] });
      toast("일정을 추가하였습니다.", { type: "success" });
      form.reset();
    },
    onError: () => toast("일정을 추가하는데 실패하였습니다.", { type: "error" }),
  });

  const { mutate: deleteScheduleMutate } = useMutation({
    mutationFn: async (id: number) => {
      const { error } = await supabase.from("schedule").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["schedule"] });
      toast("일정을 삭제하였습니다.", { type: "success" });
    },
    onError: () => toast("일정을 삭제하는데 실패하였습니다.", { type: "error" }),
  });

  const renderCell = useCallback(
    (item: NonUndefined<typeof schedules>[number], columnKey: Key) => {
      const cellValue = item[columnKey as keyof typeof item];

      switch (columnKey) {
        case "date":
          return dayjs(cellValue).format("YYYY-MM-DD HH:mm");

        case "url":
          return (
            <Link href={cellValue as string} target="_blank" className="text-blue-500">
              링크
            </Link>
          );

        case "actions":
          return (
            <Dropdown>
              <DropdownTrigger>
                <Button isIconOnly size="sm" variant="light" className="text-lg">
                  <BiDotsVerticalRounded />
                </Button>
              </DropdownTrigger>

              <DropdownMenu variant="light">
                <DropdownItem
                  key="delete"
                  color="danger"
                  onPress={() => {
                    if (confirm("정말로 삭제하시겠습니까?")) deleteScheduleMutate(item.id);
                  }}
                >
                  상품 삭제
                </DropdownItem>
              </DropdownMenu>
            </Dropdown>
          );

        default:
          return cellValue as string;
      }
    },
    [deleteScheduleMutate]
  );

  return (
    <Wrapper title="일정표">
      <div className="p-4">
        <form className="flex gap-2 items-end" onSubmit={form.handleSubmit((data) => insertScheduleMutate(data))}>
          <Input
            label="내용"
            labelPlacement="outside"
            placeholder="내용을 입력해주세요."
            {...form.register("name", { required: true })}
          />

          <Input
            label="장소"
            labelPlacement="outside"
            placeholder="장소를 입력해주세요."
            {...form.register("place", { required: true })}
          />

          <DatePicker
            hideTimeZone
            label="날짜"
            labelPlacement="outside"
            defaultValue={now(getLocalTimeZone())}
            onChange={(value) => {
              if (value) form.setValue("date", value.toDate().toISOString());
            }}
          />

          <Input
            label="관련 사이트"
            labelPlacement="outside"
            placeholder="https://"
            {...form.register("url", { required: true })}
          />

          <Button type="submit" color="primary" isLoading={insertLoading}>
            등록
          </Button>
        </form>
      </div>

      <Table
        aria-label="schedule-table"
        isHeaderSticky
        removeWrapper
        classNames={{
          base: "max-h-[calc(100vh-163px)] overflow-y-auto scrollbar-hide",
          th: "first:rounded-none last:rounded-none",
        }}
      >
        <TableHeader
          columns={[
            { key: "name", label: "내용" },
            { key: "place", label: "장소" },
            { key: "date", label: "일정" },
            { key: "url", label: "참조" },
            { key: "actions", label: "동작" },
          ]}
        >
          {(column) => <TableColumn key={column.key}>{column.label}</TableColumn>}
        </TableHeader>

        <TableBody
          items={schedules ?? []}
          isLoading={isLoading}
          loadingContent={<Spinner label="now loading..." />}
          emptyContent={
            <div className="flex flex-col items-center gap-4 justify-center mt-20">
              <BiConfused size={80} className="text-gray-200" />
              <p>일정이 없습니다.</p>
            </div>
          }
        >
          {(items) => (
            <TableRow key={items.id}>
              {(columnKey) => <TableCell className="p-4">{renderCell(items, columnKey)}</TableCell>}
            </TableRow>
          )}
        </TableBody>
      </Table>
    </Wrapper>
  );
}
