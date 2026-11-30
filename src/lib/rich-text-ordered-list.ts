import type { Editor } from "@tiptap/react";
import OrderedList from "@tiptap/extension-ordered-list";

export type OrderedListStyleType = "decimal" | "lower-roman" | "lower-alpha";

const listStyleTypeValues: OrderedListStyleType[] = [
  "decimal",
  "lower-roman",
  "lower-alpha",
];

function parseListStyleType(element: HTMLElement): OrderedListStyleType {
  const inlineStyle = element.style.listStyleType as OrderedListStyleType;
  if (listStyleTypeValues.includes(inlineStyle)) {
    return inlineStyle;
  }

  switch (element.getAttribute("type")) {
    case "i":
      return "lower-roman";
    case "a":
      return "lower-alpha";
    default:
      return "decimal";
  }
}

export const StyledOrderedList = OrderedList.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      listStyleType: {
        default: "decimal" as OrderedListStyleType,
        parseHTML: (element) => parseListStyleType(element),
        renderHTML: (attributes) => {
          const listStyleType = attributes.listStyleType as OrderedListStyleType;
          if (!listStyleType || listStyleType === "decimal") {
            return {};
          }

          const typeAttr =
            listStyleType === "lower-roman"
              ? "i"
              : listStyleType === "lower-alpha"
                ? "a"
                : undefined;

          return {
            style: `list-style-type: ${listStyleType}`,
            ...(typeAttr ? { type: typeAttr } : {}),
          };
        },
      },
    };
  },
});

export function setOrderedListStyle(
  editor: Editor,
  listStyleType: OrderedListStyleType,
) {
  if (editor.isActive("orderedList", { listStyleType })) {
    editor.chain().focus().toggleOrderedList().run();
    return;
  }

  if (editor.isActive("orderedList")) {
    editor
      .chain()
      .focus()
      .updateAttributes("orderedList", { listStyleType })
      .run();
    return;
  }

  editor
    .chain()
    .focus()
    .toggleOrderedList()
    .updateAttributes("orderedList", { listStyleType })
    .run();
}
