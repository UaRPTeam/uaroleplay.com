"use client";

import { EditorContent, Mark, useEditor, useEditorState, type ChainedCommands } from "@tiptap/react";
import { Image } from "@tiptap/extension-image";
import { StarterKit } from "@tiptap/starter-kit";
import { useState } from "react";
import { isSafeLink, type BlogContent } from "../../lib/blog-types";
import { fromEditorDocument, toEditorDocument } from "./editor-document";
import styles from "./admin.module.css";

// Toolbar groups adapted from MontrealHouse's rich-text editor.
const tools = [
  { label: "Жирний", active: "bold", run: (chain: ChainedCommands) => chain.toggleBold() },
  { label: "Курсив", active: "italic", run: (chain: ChainedCommands) => chain.toggleItalic() },
  { label: "Заголовок", active: "heading", run: (chain: ChainedCommands) => chain.toggleHeading({ level: 2 }) },
  { label: "Список", active: "bulletList", run: (chain: ChainedCommands) => chain.toggleBulletList() },
  { label: "Нумерація", active: "orderedList", run: (chain: ChainedCommands) => chain.toggleOrderedList() },
  { label: "Цитата", active: "blockquote", run: (chain: ChainedCommands) => chain.toggleBlockquote() },
];

const LegacyAlignment = Mark.create({
  name: "legacyAlignment",
  addAttributes() {
    return { value: { default: null, rendered: false } };
  },
  renderHTML({ mark }) {
    return ["span", { "data-legacy-alignment": mark.attrs.value }, 0];
  },
});

const extensions = [
  StarterKit.configure({
    codeBlock: false,
    horizontalRule: false,
    link: { openOnClick: false, autolink: false, isAllowedUri: isSafeLink },
  }),
  Image,
  LegacyAlignment,
];

export default function RichTextEditor({
  body, onChange,
}: { body: BlogContent["body"]; onChange: (body: BlogContent["body"]) => void }) {
  const [initial] = useState(() => toEditorDocument(body));
  const [link, setLink] = useState<string | null>(null);
  const editor = useEditor({
    content: initial,
    extensions,
    immediatelyRender: false,
    editorProps: { attributes: { "aria-labelledby": "post-body-label", "aria-multiline": "true", role: "textbox" } },
    onUpdate: ({ editor }) => onChange(fromEditorDocument(editor.getJSON())),
  });
  const active = useEditorState({
    editor,
    selector: ({ editor }) => tools.map((tool) => editor?.isActive(tool.active) ?? false),
  });

  return (
    <section className={styles.editor} aria-labelledby="post-body-label">
      <h2 id="post-body-label">Текст статті</h2>
      <div className={styles.toolbar} role="group" aria-label="Форматування тексту">
        {tools.map((tool, index) => (
          <button
            key={tool.active}
            type="button"
            aria-pressed={active?.[index] ?? false}
            disabled={!editor}
            onClick={() => editor && tool.run(editor.chain().focus()).run()}
          >
            {tool.label}
          </button>
        ))}
        <button
          type="button"
          aria-expanded={link !== null}
          disabled={!editor}
          onClick={() => setLink(link === null ? editor?.getAttributes("link").href ?? "" : null)}
        >
          Посилання
        </button>
      </div>
      {link !== null && (
        <div className={styles.linkEditor}>
          <input aria-label="Адреса посилання" inputMode="url" value={link} onChange={(event) => setLink(event.target.value)} />
          <button
            className={styles.button}
            type="button"
            disabled={!isSafeLink(link.trim())}
            onClick={() => {
              editor?.chain().focus().extendMarkRange("link").setLink({ href: link.trim() }).run();
              setLink(null);
            }}
          >Застосувати</button>
          <button className={styles.button} type="button" onClick={() => {
            editor?.chain().focus().extendMarkRange("link").unsetLink().run();
            setLink(null);
          }}>Прибрати посилання</button>
        </div>
      )}
      <EditorContent className={styles.editorContent} editor={editor} />
    </section>
  );
}
