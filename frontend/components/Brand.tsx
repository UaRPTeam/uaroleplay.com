import Image from "next/image";
import Link from "next/link";

export default function Brand() {
  return (
    <Link href="/" className="site-brand" aria-label="UaRP, головна">
      <Image src="/logo.png" alt="" width={44} height={44} />
      <span>UaRP</span>
    </Link>
  );
}
