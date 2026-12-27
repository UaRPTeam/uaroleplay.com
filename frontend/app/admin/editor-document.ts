import type { JSONContent } from "@tiptap/react";
import { isSafeLink, legacyAlignments, type BlogContent, type BlogTextBlock } from "../../lib/blog-types";

type AlignmentMark = keyof typeof legacyAlignments;

function fromTextBlock(block: BlogTextBlock): JSONContent {
  const heading = /^h([1-6])$/.exec(block.style ?? "");
  const text = block.children.flatMap((span) => {
    const marks = (span.marks ?? []).flatMap((mark): NonNullable<JSONContent["marks"]> => {
      if (mark === "strong") return [{ type: "bold" }];
      if (mark === "em") return [{ type: "italic" }];
      if (mark === "code" || mark === "underline" || mark === "strike") return [{ type: mark }];
      if (mark in legacyAlignments) return [{ type: "legacyAlignment", attrs: { value: mark } }];
      const link = block.markDefs?.find((definition) => definition._key === mark);
      return isSafeLink(link?.href) ? [{ type: "link", attrs: { href: link.href } }] : [];
    });

    return span.text?.split("\n").flatMap((part, index) => [
      ...(index ? [{ type: "hardBreak", marks }] : []),
      ...(part ? [{ type: "text", text: part, marks }] : []),
    ]) ?? [];
  });

  const paragraph = { type: "paragraph", content: text };
  if (heading) return { type: "heading", attrs: { level: Number(heading[1]) }, content: text };
  if (block.style === "blockquote") return { type: "blockquote", content: [paragraph] };
  return paragraph;
}

export function toEditorDocument(body: BlogContent["body"]): JSONContent {
  const root: JSONContent[] = [];
  const lists: JSONContent[] = [];

  for (const block of body) {
    if (block._type === "image") {
      lists.length = 0;
      root.push({
        type: "image",
        attrs: {
          src: block.url, alt: block.alt,
          width: block.dimensions?.width, height: block.dimensions?.height,
        },
      });
      continue;
    }

    const node = fromTextBlock(block);
    if (!block.listItem) {
      lists.length = 0;
      root.push(node);
      continue;
    }

    const depth = Math.min(block.level ?? 1, lists.length + 1);
    lists.length = Math.min(lists.length, depth);
    const type = block.listItem === "number" ? "orderedList" : "bulletList";
    let list = lists[depth - 1];
    if (list?.type !== type) {
      list = { type, content: [] };
      const parent = lists[depth - 2]?.content?.at(-1);
      (parent?.content ?? root).push(list);
      lists[depth - 1] = list;
    }

    list.content?.push({ type: "listItem", content: [node] });
  }

  return { type: "doc", content: root.length ? root : [{ type: "paragraph" }] };
}

function toTextBlock(node: JSONContent, style: string): BlogTextBlock {
  const markDefs: NonNullable<BlogTextBlock["markDefs"]> = [];
  const children = (node.content ?? []).map((span) => {
    const marks = (span.marks ?? []).flatMap((mark): string[] => {
      if (mark.type === "link" && isSafeLink(mark.attrs?.href)) {
        const _key = crypto.randomUUID();
        markDefs.push({ _type: "link", _key, href: mark.attrs.href });
        return [_key];
      }
      if (mark.type === "bold") return ["strong"];
      if (mark.type === "italic") return ["em"];
      if (mark.type === "legacyAlignment" && typeof mark.attrs?.value === "string" && mark.attrs.value in legacyAlignments) {
        return [mark.attrs?.value as AlignmentMark];
      }
      return mark.type && ["underline", "strike", "code"].includes(mark.type) ? [mark.type] : [];
    });

    return {
      _type: "span" as const,
      _key: crypto.randomUUID(),
      text: span.type === "hardBreak" ? "\n" : span.text ?? "",
      marks,
    };
  });
  return { _type: "block", _key: crypto.randomUUID(), style, children, markDefs };
}

export function fromEditorDocument(document: JSONContent): BlogContent["body"] {
  function flatten(node: JSONContent, level = 1): BlogContent["body"] {
    if (node.type === "bulletList" || node.type === "orderedList") {
      const listItem = node.type === "bulletList" ? "bullet" : "number";
      return (node.content ?? []).flatMap((item) => (item.content ?? []).flatMap((child) => {
        if (child.type === "bulletList" || child.type === "orderedList") return flatten(child, level + 1);
        return [{ ...toTextBlock(child, "normal"), listItem, level }];
      }));
    }

    if (node.type === "blockquote") {
      return (node.content ?? []).map((child) => toTextBlock(child, "blockquote"));
    }

    if (node.type === "image") {
      const { src, alt, width, height } = node.attrs ?? {};
      return [{
        _type: "image", _key: crypto.randomUUID(), url: src, alt: alt ?? null,
        dimensions: width && height ? { width: Number(width), height: Number(height) } : null,
      }];
    }

    const style = node.type === "heading" ? `h${node.attrs?.level}` : "normal";
    return [toTextBlock(node, style)];
  }

  return (document.content ?? []).flatMap((node) => flatten(node));
}
