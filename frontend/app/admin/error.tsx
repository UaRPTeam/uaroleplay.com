"use client";

import { RotateCw } from "lucide-react";
import StatusScreen from "../../components/StatusScreen";
import styles from "../../components/StatusScreen.module.css";

export default function AdminError({ retry }: { retry: () => void }) {
  return (
    <StatusScreen kind="editorial" action={
      <button type="button" className={styles.primary} onClick={retry}>
        <RotateCw aria-hidden="true" /> Спробувати ще раз
      </button>
    } />
  );
}
