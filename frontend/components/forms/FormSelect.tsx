"use client";

import * as Select from "@radix-ui/react-select";
import { Check, ChevronDown } from "lucide-react";
import { useId, useState, useSyncExternalStore } from "react";
import styles from "./controls.module.css";

const emptyValue = "__empty__";
const subscribe = () => () => {};

export default function FormSelect({ name, label, initialValue, options, emptyLabel = "Усі варіанти", disabled = false }: {
  name: string;
  label: string;
  initialValue: string;
  options: Record<string, string>;
  emptyLabel?: string | null;
  disabled?: boolean;
}) {
  const id = useId();
  const [value, setValue] = useState(initialValue || emptyValue);
  const hydrated = useSyncExternalStore(subscribe, () => true, () => false);
  const items = emptyLabel === null ? options : { [emptyValue]: emptyLabel, ...options };

  return (
    <div className={styles.field}>
      <div className={styles.enhancedSelect}>
        <label htmlFor={id}>{label}</label>
        <input type="hidden" name={name} value={value === emptyValue ? "" : value} disabled={!hydrated || disabled} />
        <Select.Root value={value} onValueChange={setValue} disabled={disabled}>
          <Select.Trigger id={id} className={styles.selectTrigger}>
            <Select.Value>{items[value]}</Select.Value>
            <Select.Icon asChild><ChevronDown aria-hidden="true" /></Select.Icon>
          </Select.Trigger>
          <Select.Portal>
            <Select.Content position="popper" sideOffset={6} align="start" className={styles.selectMenu}>
              <Select.Viewport>
                {Object.entries(items).map(([key, text]) => (
                  <Select.Item key={key} value={key} textValue={text} className={styles.selectItem}>
                    <Select.ItemText>{text}</Select.ItemText>
                    <Select.ItemIndicator asChild><Check aria-hidden="true" /></Select.ItemIndicator>
                  </Select.Item>
                ))}
              </Select.Viewport>
            </Select.Content>
          </Select.Portal>
        </Select.Root>
      </div>
      <noscript>
        <label className={styles.fallbackSelect}>
          {label}
          <span className={styles.fallbackControl}>
            <select name={name} defaultValue={initialValue} className={styles.input} disabled={disabled}>
              {emptyLabel !== null && <option value="">{emptyLabel}</option>}
              {Object.entries(options).map(([key, text]) => <option key={key} value={key}>{text}</option>)}
            </select>
            <ChevronDown aria-hidden="true" />
          </span>
        </label>
      </noscript>
    </div>
  );
}
