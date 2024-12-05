import { Dropdown, DropdownItem, DropdownMenu, DropdownTrigger } from "@nextui-org/react";
import Heading, { Level } from "@tiptap/extension-heading";
import ListItem from "@tiptap/extension-list-item";
import Table from "@tiptap/extension-table";
import TableCell from "@tiptap/extension-table-cell";
import TableHeader from "@tiptap/extension-table-header";
import TableRow from "@tiptap/extension-table-row";
import TextAlign from "@tiptap/extension-text-align";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useEffect, useMemo } from "react";
import { BiBold, BiClipboard, BiHeading, BiItalic, BiListOl, BiListUl, BiPaste, BiTable, BiText } from "react-icons/bi";
import { FiAlignCenter, FiAlignLeft, FiAlignRight } from "react-icons/fi";
import { toast } from "react-toastify";

export const Editor = (props: Parameters<typeof useEditor>[0]) => {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Heading.configure({
        levels: [1, 2, 3, 4, 5, 6],
      }),
      TextAlign.configure({
        types: ["heading", "paragraph"],
      }),
      Table.configure({
        resizable: true, // 테이블 크기 조정 활성화
      }),
      TableRow,
      TableCell,
      TableHeader,
      ListItem,
    ],
    ...props,
  });

  const toolbars = useMemo(() => {
    if (editor) {
      return [
        { label: <BiText />, action: () => editor.chain().focus().setParagraph().run() },
        {
          label: <BiBold />,
          action: () => editor.chain().focus().toggleBold().run(),
        },
        {
          label: <BiItalic />,
          action: () => editor.chain().focus().toggleItalic().run(),
        },
        {
          label: <FiAlignLeft />,
          action: () => editor.chain().focus().setTextAlign("left").run(),
        },
        {
          label: <FiAlignCenter />,
          action: () => editor.chain().focus().setTextAlign("center").run(),
        },
        {
          label: <FiAlignRight />,
          action: () => editor.chain().focus().setTextAlign("right").run(),
        },
        {
          label: <BiListUl />,
          action: () => editor.chain().focus().toggleBulletList().run(),
        },
        {
          label: <BiListOl />,
          action: () => editor.chain().focus().toggleOrderedList().run(),
        },
        {
          label: <BiTable />,
          action: () => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run(),
        },
        {
          label: <BiPaste />,
          action: async () => {
            const content = prompt("HTML문서를 입력해주세요.");

            if (editor && content) {
              editor.commands.setContent(`${editor.getHTML()} ${content}`);
            }
          },
        },
        {
          label: <BiClipboard />,
          action: async () => {
            if (editor) {
              await navigator.clipboard.writeText(editor.getHTML());
              toast("복사하였습니다!", { type: "success" });
            } else {
              toast("설명글을 입력해주세요.", { type: "error" });
            }
          },
        },
      ];
    }
    return [];
  }, [editor]);

  const handleHeadingChange = (level: Level) => {
    if (editor) {
      editor.chain().focus().setHeading({ level }).run();
    }
  };

  useEffect(() => {
    const content = props?.content;

    if (editor && content && content !== editor.getHTML()) {
      editor.commands.setContent(content);
    }
  }, [editor, props?.content]);

  return (
    <div className="flex flex-col h-[calc(100vh-300px)] border editor-container">
      <div className="border-b-1 flex divide-gray-300 py-3">
        <Dropdown>
          <DropdownTrigger className="w-10 flex justify-center items-center border-r last:border-r-0 hover:bg-gray-100">
            <button>
              <BiHeading />
            </button>
          </DropdownTrigger>

          <DropdownMenu>
            {[1, 2, 3, 4, 5, 6].map((value) => (
              <DropdownItem key={value} onPress={() => handleHeadingChange(value as Level)}>
                Heading {value}
              </DropdownItem>
            ))}
          </DropdownMenu>
        </Dropdown>

        {toolbars.map(({ label, action }, index) => (
          <button
            key={index}
            type="button"
            onClick={action}
            className="w-10 flex justify-center items-center border-r last:border-r-0 hover:bg-gray-100"
          >
            {label}
          </button>
        ))}
      </div>

      <div className="p-2 h-full overflow-y-scroll">
        <EditorContent editor={editor} className="outline-none" />
      </div>
    </div>
  );
};
