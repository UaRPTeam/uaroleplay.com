import Image from "next/image";
import type { AdminRole } from "../lib/admin-permissions";

export default function EditorialPortrait({ role, size, sizes, className }: {
  role: AdminRole;
  size: number;
  sizes?: string;
  className?: string;
}) {
  return (
    <Image src={`/images/editorial/${role}.webp`} alt="" width={size} height={size} sizes={sizes} className={className} />
  );
}
