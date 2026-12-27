"use client";

import * as Select from "@radix-ui/react-select";
import { Check, ChevronDown } from "lucide-react";
import { useId, useState, useSyncExternalStore } from "react";
import styles from "./controls.module.css";

const allItems = "all";
const subscribe = () => () => {};

export default function FormSelect({ name, label, initialValue, options }: {
  name: string;
  label: string;
  initialValue: string;
  options: Record<string, string>;
}) {
  const id = useId();
  const [value, setValue] = useState(initialValue || allItems);
  const hydrated = useSyncExternalStore(subscribe, () => true, () => false);
  const optionsWithDefault: Record<string, string> = { [allItems]: "Усі варіанти", ...options };

  return (
    <div className={styles.field}>
      <div className={styles.enhancedSelect}>
        <label htmlFor={id}>{label}</label>
        <input type="hidden" name={name} value={value === allItems ? "" : value} disabled={!hydrated} />
        <Select.Root value={value} onValueChange={setValue}>
          <Select.Trigger id={id} className={styles.selectTrigger}>
            <Select.Value>{optionsWithDefault[value]}</Select.Value>
            <Select.Icon asChild><ChevronDown aria-hidden="true" /></Select.Icon>
          </Select.Trigger>
          <Select.Portal>
            <Select.Content position="popper" sideOffset={6} align="start" className={styles.selectMenu}>
              <Select.Viewport>
                {Object.entries(optionsWithDefault).map(([key, text]) => (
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
          <select name={name} defaultValue={initialValue} className={styles.input}>
            <option value="">Усі варіанти</option>
            {Object.entries(options).map(([key, text]) => <option key={key} value={key}>{text}</option>)}
          </select>
        </label>
      </noscript>
    </div>
  );
}
