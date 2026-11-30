"use client";

import { useEditor, EditorContent, useEditorState } from "@tiptap/react";
import type { Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import Underline from "@tiptap/extension-underline";
import Image from "@tiptap/extension-image";
import { Table } from "@tiptap/extension-table";
import { TableRow } from "@tiptap/extension-table-row";
import { TableCell } from "@tiptap/extension-table-cell";
import { TableHeader } from "@tiptap/extension-table-header";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type SVGProps,
} from "react";
import { RichTextImageModal } from "@/components/ui/RichTextImageModal";
import { cn } from "@/lib/cn";
import {
  imageFilesFrom,
  uploadLessonImage,
} from "@/lib/uploads/lesson-images";
import { richTextContentClassName } from "@/lib/rich-text-content";
import {
  setOrderedListStyle,
  StyledOrderedList,
} from "@/lib/rich-text-ordered-list";

export interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  ariaLabel?: string;
}

type IconProps = SVGProps<SVGSVGElement>;

const editorContentClass = cn(
  richTextContentClassName,
  "min-h-[7.5rem] px-3 py-2.5 text-on-surface focus:outline-none",
  "[&_img]:cursor-pointer",
  "[&_img.ProseMirror-selectednode]:outline [&_img.ProseMirror-selectednode]:outline-2 [&_img.ProseMirror-selectednode]:outline-offset-2 [&_img.ProseMirror-selectednode]:outline-primary",
  "[&_.selectedCell]:bg-primary/10",
  // The Placeholder extension only tags the node; the visible hint is ours.
  "[&_.is-editor-empty]:before:pointer-events-none [&_.is-editor-empty]:before:float-left [&_.is-editor-empty]:before:h-0 [&_.is-editor-empty]:before:text-on-surface-variant [&_.is-editor-empty]:before:content-[attr(data-placeholder)]",
);

function ToolbarIcon({
  className,
  children,
  ...props
}: IconProps & { children: ReactNode }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      aria-hidden
      {...props}
    >
      {children}
    </svg>
  );
}

function BoldIcon(props: IconProps) {
  return (
    <ToolbarIcon {...props}>
      <path d="M8 5h5.5a3.5 3.5 0 010 7H8V5z" strokeLinejoin="round" />
      <path d="M8 12h6.5a3.5 3.5 0 010 7H8v-7z" strokeLinejoin="round" />
    </ToolbarIcon>
  );
}

function ItalicIcon(props: IconProps) {
  return (
    <ToolbarIcon {...props}>
      <path
        d="M14 5h-6M10 19h6M13 5l-2 14"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </ToolbarIcon>
  );
}

function UnderlineIcon(props: IconProps) {
  return (
    <ToolbarIcon {...props}>
      <path d="M7 5v6a5 5 0 0010 0V5" strokeLinecap="round" />
      <path d="M6 19h12" strokeLinecap="round" />
    </ToolbarIcon>
  );
}

function BulletListIcon(props: IconProps) {
  return (
    <ToolbarIcon {...props}>
      <path d="M9 6h10M9 12h10M9 18h10" strokeLinecap="round" />
      <circle cx="5" cy="6" r="1" fill="currentColor" stroke="none" />
      <circle cx="5" cy="12" r="1" fill="currentColor" stroke="none" />
      <circle cx="5" cy="18" r="1" fill="currentColor" stroke="none" />
    </ToolbarIcon>
  );
}

function NumberedListIcon(props: IconProps) {
  return (
    <ToolbarIcon {...props}>
      <path d="M10 6h9M10 12h9M10 18h9" strokeLinecap="round" />
      <path d="M5.5 7.5V5M4 6.5h3" strokeLinecap="round" />
      <path
        d="M4 12h1.5l1.5 2v1.5H4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4 18h2.2a1 1 0 100-2H4v2z"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </ToolbarIcon>
  );
}

function RomanListIcon(props: IconProps) {
  return (
    <ToolbarIcon {...props}>
      <path d="M10 6h9M10 12h9M10 18h9" strokeLinecap="round" />
      <path d="M4.5 6.5h2v3.5" strokeLinecap="round" strokeLinejoin="round" />
      <path
        d="M4 12h3.2a1.2 1.2 0 110 2.4H4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4.5 17.5h2.2a1 1 0 100-2H4.5v2z"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </ToolbarIcon>
  );
}

function AlphaListIcon(props: IconProps) {
  return (
    <ToolbarIcon {...props}>
      <path d="M10 6h9M10 12h9M10 18h9" strokeLinecap="round" />
      <path
        d="M4 7.5h2.2l-1.4 2.2 1.4 2.3H4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4 12h2.6a1.2 1.2 0 110 2.4H4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4 17.5h2.4a1 1 0 100-2H4v2z"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </ToolbarIcon>
  );
}

function HeadingIcon(props: IconProps) {
  return (
    <ToolbarIcon {...props}>
      <path
        d="M6 6v12M6 12h8M14 6v12"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </ToolbarIcon>
  );
}

function LinkIcon(props: IconProps) {
  return (
    <ToolbarIcon {...props}>
      <path
        d="M10 14a3.5 3.5 0 004.95 0l2.05-2.05a3.5 3.5 0 00-4.95-4.95L11 8"
        strokeLinecap="round"
      />
      <path
        d="M14 10a3.5 3.5 0 00-4.95 0L7 12.05a3.5 3.5 0 004.95 4.95L13 16"
        strokeLinecap="round"
      />
    </ToolbarIcon>
  );
}

function ImageIcon(props: IconProps) {
  return (
    <ToolbarIcon {...props}>
      <rect x="4" y="5" width="16" height="14" rx="2" />
      <circle cx="9" cy="10" r="1.5" fill="currentColor" stroke="none" />
      <path
        d="M7 16l3.5-3.5L14 15l2-2 3 3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </ToolbarIcon>
  );
}

function TableIcon(props: IconProps) {
  return (
    <ToolbarIcon {...props}>
      <rect x="4" y="5" width="16" height="14" rx="1.5" />
      <path d="M4 10h16M4 14h16M10 5v14M14 5v14" />
    </ToolbarIcon>
  );
}

function AddRowIcon(props: IconProps) {
  return (
    <ToolbarIcon {...props}>
      <rect x="4" y="4" width="16" height="10" rx="1.5" />
      <path d="M4 8h16M10 4v10" />
      <path d="M12 16v4M10 18h4" strokeLinecap="round" />
    </ToolbarIcon>
  );
}

function DeleteRowIcon(props: IconProps) {
  return (
    <ToolbarIcon {...props}>
      <rect x="4" y="4" width="16" height="10" rx="1.5" />
      <path d="M4 8h16M10 4v10" />
      <path d="M10 18h4" strokeLinecap="round" />
    </ToolbarIcon>
  );
}

function AddColumnIcon(props: IconProps) {
  return (
    <ToolbarIcon {...props}>
      <rect x="4" y="5" width="10" height="14" rx="1.5" />
      <path d="M9 5v14M4 12h10" />
      <path d="M17 10v4M15 12h4" strokeLinecap="round" />
    </ToolbarIcon>
  );
}

function DeleteColumnIcon(props: IconProps) {
  return (
    <ToolbarIcon {...props}>
      <rect x="4" y="5" width="10" height="14" rx="1.5" />
      <path d="M9 5v14M4 12h10" />
      <path d="M15 12h4" strokeLinecap="round" />
    </ToolbarIcon>
  );
}

function RemoveImageIcon(props: IconProps) {
  return (
    <ToolbarIcon {...props}>
      <rect x="4" y="5" width="16" height="14" rx="2" />
      <circle cx="9" cy="10" r="1.5" fill="currentColor" stroke="none" />
      <path
        d="M7 16l3.5-3.5L14 15l2-2 3 3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M17 7l3 3M20 7l-3 3" strokeLinecap="round" />
    </ToolbarIcon>
  );
}

function ToolbarSeparator() {
  return (
    <span
      aria-hidden
      className="mx-1 my-1 w-px self-stretch bg-card-border"
    />
  );
}

function ToolbarButton({
  active,
  onClick,
  icon: Icon,
  label,
}: {
  active?: boolean;
  onClick: () => void;
  icon: (props: IconProps) => ReactNode;
  label: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={active ?? false}
      onMouseDown={(event) => {
        // Keep the editor selection; button focus would collapse marks/toolbar state.
        event.preventDefault();
      }}
      onClick={onClick}
      className={cn(
        "group relative flex size-8 items-center justify-center rounded-md transition-colors",
        active
          ? "bg-primary text-on-primary"
          : "text-on-surface-variant hover:bg-surface-container hover:text-on-surface",
      )}
    >
      <Icon className="size-4" />
      <span
        role="tooltip"
        className="pointer-events-none absolute -bottom-9 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-md bg-inverse-surface px-2 py-1 text-xs font-medium text-inverse-on-surface opacity-0 shadow-card transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
      >
        {label}
      </span>
    </button>
  );
}

function RichTextToolbar({
  editor,
  onInsertImage,
}: {
  editor: Editor;
  onInsertImage: () => void;
}) {
  // TipTap v3 does not re-render on selection changes by default — subscribe explicitly.
  const active = useEditorState({
    editor,
    selector: ({ editor: current }) => {
      if (!current) {
        return {
          bold: false,
          italic: false,
          underline: false,
          bulletList: false,
          decimalList: false,
          romanList: false,
          alphaList: false,
          heading: false,
          link: false,
          table: false,
          image: false,
        };
      }

      return {
        bold: current.isActive("bold"),
        italic: current.isActive("italic"),
        underline: current.isActive("underline"),
        bulletList: current.isActive("bulletList"),
        decimalList: current.isActive("orderedList", {
          listStyleType: "decimal",
        }),
        romanList: current.isActive("orderedList", {
          listStyleType: "lower-roman",
        }),
        alphaList: current.isActive("orderedList", {
          listStyleType: "lower-alpha",
        }),
        heading: current.isActive("heading", { level: 2 }),
        link: current.isActive("link"),
        table: current.isActive("table"),
        image: current.isActive("image"),
      };
    },
  });

  return (
    <div className="flex flex-wrap gap-0.5 border-b border-card-border bg-surface-container-low/80 px-2 py-1.5">
      <ToolbarButton
        label="Bold"
        icon={BoldIcon}
        active={active.bold}
        onClick={() => editor.chain().focus().toggleBold().run()}
      />
      <ToolbarButton
        label="Italic"
        icon={ItalicIcon}
        active={active.italic}
        onClick={() => editor.chain().focus().toggleItalic().run()}
      />
      <ToolbarButton
        label="Underline"
        icon={UnderlineIcon}
        active={active.underline}
        onClick={() => editor.chain().focus().toggleUnderline().run()}
      />
      <ToolbarButton
        label="Bullet list"
        icon={BulletListIcon}
        active={active.bulletList}
        onClick={() => editor.chain().focus().toggleBulletList().run()}
      />
      <ToolbarButton
        label="Numbered list"
        icon={NumberedListIcon}
        active={active.decimalList}
        onClick={() => setOrderedListStyle(editor, "decimal")}
      />
      <ToolbarButton
        label="Roman list"
        icon={RomanListIcon}
        active={active.romanList}
        onClick={() => setOrderedListStyle(editor, "lower-roman")}
      />
      <ToolbarButton
        label="Alphabetical list"
        icon={AlphaListIcon}
        active={active.alphaList}
        onClick={() => setOrderedListStyle(editor, "lower-alpha")}
      />
      <ToolbarButton
        label="Heading"
        icon={HeadingIcon}
        active={active.heading}
        onClick={() =>
          editor.chain().focus().toggleHeading({ level: 2 }).run()
        }
      />
      <ToolbarButton
        label="Link"
        icon={LinkIcon}
        active={active.link}
        onClick={() => {
          const previousUrl = editor.getAttributes("link").href as
            | string
            | undefined;
          const nextUrl = window.prompt("Enter URL", previousUrl ?? "https://");
          if (nextUrl === null) return;
          if (nextUrl === "") {
            editor.chain().focus().extendMarkRange("link").unsetLink().run();
            return;
          }
          editor
            .chain()
            .focus()
            .extendMarkRange("link")
            .setLink({ href: nextUrl })
            .run();
        }}
      />
      <ToolbarButton
        label="Insert image"
        icon={ImageIcon}
        active={active.image}
        onClick={onInsertImage}
      />
      {active.image && (
        <ToolbarButton
          label="Remove image"
          icon={RemoveImageIcon}
          onClick={() => editor.chain().focus().deleteSelection().run()}
        />
      )}
      <ToolbarButton
        label="Insert table"
        icon={TableIcon}
        active={active.table}
        onClick={() => {
          if (active.table) return;
          editor
            .chain()
            .focus()
            .insertTable({ rows: 3, cols: 3, withHeaderRow: true })
            .run();
        }}
      />
      {active.table && (
        <>
          <ToolbarSeparator />
          <ToolbarButton
            label="Add row below"
            icon={AddRowIcon}
            onClick={() => editor.chain().focus().addRowAfter().run()}
          />
          <ToolbarButton
            label="Delete row"
            icon={DeleteRowIcon}
            onClick={() => editor.chain().focus().deleteRow().run()}
          />
          <ToolbarButton
            label="Add column after"
            icon={AddColumnIcon}
            onClick={() => editor.chain().focus().addColumnAfter().run()}
          />
          <ToolbarButton
            label="Delete column"
            icon={DeleteColumnIcon}
            onClick={() => editor.chain().focus().deleteColumn().run()}
          />
          <ToolbarButton
            label="Delete table"
            icon={TableIcon}
            onClick={() => editor.chain().focus().deleteTable().run()}
          />
        </>
      )}
    </div>
  );
}

export function RichTextEditor({
  value,
  onChange,
  placeholder = "Write lesson details...",
  className,
  ariaLabel = "Rich text editor",
}: RichTextEditorProps) {
  const [imageModalOpen, setImageModalOpen] = useState(false);
  const [uploadCount, setUploadCount] = useState(0);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const lastEmittedHtml = useRef(value);
  const editorRef = useRef<Editor | null>(null);

  // Stable so the editor's paste/drop handlers, created once, stay current.
  const uploadAndInsert = useCallback(async (files: File[], at?: number) => {
    setUploadError(null);
    setUploadCount((count) => count + files.length);

    let position = at;
    for (const file of files) {
      const result = await uploadLessonImage(file);
      setUploadCount((count) => count - 1);

      if (!result.ok) {
        setUploadError(result.error);
        continue;
      }

      const current = editorRef.current;
      if (!current || current.isDestroyed) continue;
      // The drop position can be stale if the author kept typing while the
      // upload ran, so keep it inside the current document.
      const target = Math.min(
        position ?? current.state.selection.from,
        current.state.doc.content.size,
      );
      current
        .chain()
        .focus()
        .insertContentAt(target, {
          type: "image",
          attrs: { src: result.url },
        })
        .run();
      // Later images follow the caret the insert just moved.
      position = undefined;
    }
  }, []);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        orderedList: false,
        // StarterKit ships Link + Underline; keep Underline separate for clarity,
        // and configure Link here so it isn't registered twice.
        underline: false,
        link: {
          openOnClick: false,
          HTMLAttributes: { class: "text-primary underline" },
        },
      }),
      StyledOrderedList,
      Underline,
      Placeholder.configure({ placeholder }),
      // No HTMLAttributes on either node: presentation comes from the shared
      // prose styles, so stored lesson HTML stays free of utility classes.
      Image.configure({ allowBase64: false }),
      Table.configure({ resizable: false }),
      TableRow,
      TableHeader,
      TableCell,
    ],
    content: value || "",
    editorProps: {
      attributes: {
        class: editorContentClass,
        "aria-label": ariaLabel,
      },
      // Screenshots and dragged files upload to storage instead of being
      // dropped on the floor (base64 images are not allowed in lesson HTML).
      handlePaste: (_view, event) => {
        const files = imageFilesFrom(event.clipboardData?.files);
        if (files.length === 0) return false;
        event.preventDefault();
        void uploadAndInsert(files);
        return true;
      },
      handleDrop: (view, event, _slice, moved) => {
        if (moved) return false;
        const files = imageFilesFrom(event.dataTransfer?.files);
        if (files.length === 0) return false;
        event.preventDefault();
        const at = view.posAtCoords({
          left: event.clientX,
          top: event.clientY,
        })?.pos;
        void uploadAndInsert(files, at);
        return true;
      },
    },
    onUpdate: ({ editor: currentEditor }) => {
      const html = currentEditor.getHTML();
      lastEmittedHtml.current = html;
      onChange(html);
    },
  });

  useEffect(() => {
    editorRef.current = editor;
  }, [editor]);

  // Only re-seed the document when the value changed outside the editor (e.g.
  // the AI writer applying content). Comparing against the last emitted HTML
  // avoids re-serialising the whole document on every keystroke.
  useEffect(() => {
    if (!editor) return;
    if (value === lastEmittedHtml.current) return;
    lastEmittedHtml.current = value;
    editor.commands.setContent(value || "", { emitUpdate: false });
  }, [editor, value]);

  if (!editor) {
    return (
      <div
        className={cn(
          "min-h-[9.5rem] rounded-xl border border-card-border bg-input-fill",
          className,
        )}
      />
    );
  }

  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl border border-card-border bg-input-fill",
        className,
      )}
    >
      <RichTextToolbar
        editor={editor}
        onInsertImage={() => setImageModalOpen(true)}
      />
      <EditorContent editor={editor} />
      {uploadCount > 0 && (
        <p
          role="status"
          className="border-t border-card-border px-3 py-2 text-xs text-on-surface-variant"
        >
          {uploadCount === 1
            ? "Uploading image…"
            : `Uploading ${uploadCount} images…`}
        </p>
      )}
      {uploadError && (
        <p
          role="alert"
          className="border-t border-card-border px-3 py-2 text-xs text-error"
        >
          {uploadError}
        </p>
      )}
      {imageModalOpen && (
        <RichTextImageModal
          onClose={() => setImageModalOpen(false)}
          onInsert={({ src, alt }) => {
            editor.chain().focus().setImage({ src, alt }).run();
          }}
        />
      )}
    </div>
  );
}
