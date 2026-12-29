"use client";

import { RotateCw } from "lucide-react";
import StatusScreen from "./StatusScreen";
import styles from "./StatusScreen.module.css";

export default function ErrorStatus() {
  return (
    <StatusScreen kind="failure" action={
      <button type="button" className={styles.primary} onClick={() => window.location.reload()}>
        <RotateCw aria-hidden="true" /> Спробувати ще раз
      </button>
    } />
  );
}
