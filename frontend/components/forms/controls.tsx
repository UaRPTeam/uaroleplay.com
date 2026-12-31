import { Check, ChevronDown, Upload } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import styles from "./controls.module.css";

type ButtonProps = ComponentProps<"button"> & {
  tone?: "primary" | "secondary" | "quiet" | "danger";
};

export function FormButton({ tone = "secondary", type = "button", className, ...props }: ButtonProps) {
  return (
    <button {...props} type={type} className={[styles.button, className].filter(Boolean).join(" ")}
      data-tone={tone} />
  );
}

export function FormInput({ className, ...props }: ComponentProps<"input">) {
  return <input {...props} className={[styles.input, className].filter(Boolean).join(" ")} />;
}

export function FormTextarea({ className, ...props }: ComponentProps<"textarea">) {
  return <textarea {...props} className={[styles.input, styles.textarea, className].filter(Boolean).join(" ")} />;
}

export function FormCheckbox({ children, ...props }: Omit<ComponentProps<"input">, "type"> & {
  children: ReactNode;
}) {
  return (
    <label className={styles.checkbox}>
      <span className={styles.checkBox}>
        <input {...props} type="checkbox" />
        <Check aria-hidden="true" />
      </span>
      {children}
    </label>
  );
}

export function FormFile({ filename, ...props }: Omit<ComponentProps<"input">, "type"> & {
  filename?: string;
}) {
  return (
    <label className={styles.file}>
      <input {...props} type="file" className="sr-only" />
      <span className={styles.fileAction}><Upload aria-hidden="true" /> Вибрати файл</span>
      <span className={styles.filename} aria-hidden="true">{filename || "Файл не вибрано"}</span>
    </label>
  );
}

export function Disclosure({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className={styles.disclosure}>
      <summary>{title} <ChevronDown aria-hidden="true" /></summary>
      {children}
    </details>
  );
}
