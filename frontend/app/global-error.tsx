"use client";

import ErrorStatus from "../components/ErrorStatus";
import styles from "../components/StatusScreen.module.css";

export default function GlobalError() {
  return (
    <html lang="uk">
      <head><title>Щось пішло не так | UaRP</title></head>
      <body className={styles.document}>
        <main><ErrorStatus /></main>
      </body>
    </html>
  );
}
