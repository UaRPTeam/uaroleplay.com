import type { ReactNode } from "react";
import styles from "./admin.module.css";

type Column<Row> = {
  id: string;
  label: string;
  isRowHeader?: boolean;
  render: (row: Row) => ReactNode;
};

// Table structure adapted from MontrealHouse's shared DataTable.
export function DataTable<Row extends { id: string }>({
  caption, columns, rows, emptyText,
}: { caption: string; columns: Column<Row>[]; rows: Row[]; emptyText: string }) {
  return (
    <div role="region" aria-label={caption} tabIndex={0} className={styles.tableRegion}>
      <table className={styles.table}>
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>{columns.map((column) => <th key={column.id} scope="col">{column.label}</th>)}</tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr><td colSpan={columns.length}>{emptyText}</td></tr>
          ) : rows.map((row) => (
            <tr key={row.id}>
              {columns.map((column) => {
                const Cell = column.isRowHeader ? "th" : "td";
                return <Cell key={column.id} scope={column.isRowHeader ? "row" : undefined}>{column.render(row)}</Cell>;
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
