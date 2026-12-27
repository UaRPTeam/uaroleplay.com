"use client";

import * as AlertDialog from "@radix-ui/react-alert-dialog";
import { useRef } from "react";
import { FormButton } from "../../components/forms/controls";
import styles from "../../components/forms/controls.module.css";

export default function UnpublishButton({ disabled }: { disabled: boolean }) {
  const submitter = useRef<HTMLButtonElement>(null);

  return (
    <AlertDialog.Root>
      <AlertDialog.Trigger asChild>
        <FormButton disabled={disabled}>Зняти з публікації</FormButton>
      </AlertDialog.Trigger>
      <button hidden ref={submitter} type="submit" name="operation" value="unpublish" disabled={disabled} />
      <AlertDialog.Portal>
        <AlertDialog.Overlay className={styles.dialogOverlay} />
        <AlertDialog.Content className={styles.dialog}>
          <AlertDialog.Title>Зняти статтю з публікації?</AlertDialog.Title>
          <AlertDialog.Description>Стаття зникне з блогу й залишиться в чернетках.</AlertDialog.Description>
          <div className={styles.dialogActions}>
            <AlertDialog.Cancel asChild><FormButton>Скасувати</FormButton></AlertDialog.Cancel>
            <AlertDialog.Action asChild>
              <FormButton tone="danger" disabled={disabled} onClick={() => {
                const button = submitter.current;
                if (button && !button.disabled) button.form?.requestSubmit(button);
              }}>
                Зняти з публікації
              </FormButton>
            </AlertDialog.Action>
          </div>
        </AlertDialog.Content>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
