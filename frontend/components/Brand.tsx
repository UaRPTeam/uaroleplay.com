import Image from "next/image";
import Link from "next/link";

export default function Brand({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <Link href="/" className="site-brand" onNavigate={onNavigate} aria-label="UaRP, головна">
      <Image src="/logo.png" alt="" width={44} height={44} />
      <span>UaRP</span>
    </Link>
  );
}
