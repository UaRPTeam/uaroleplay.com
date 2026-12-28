import Image from "next/image";
import styles from "./MascotArt.module.css";

export type MascotName =
  | "letter" | "map" | "journal" | "lantern"
  | "friends" | "character" | "quill" | "questions";

type MascotArtProps = {
  name: MascotName;
  variant?: "accent" | "tile" | "banner";
  className?: string;
};

const sizes = {
  accent: "(max-width: 560px) 80px, 120px",
  tile: "(max-width: 680px) 115px, 160px",
  banner: "(max-width: 560px) 110px, 205px",
};

export default function MascotArt({ name, variant = "accent", className }: MascotArtProps) {
  return (
    <span className={[styles.art, styles[variant], styles[name], className].filter(Boolean).join(" ")}>
      <Image
        src={`/images/mascots/${name}.png`}
        width={384}
        height={384}
        sizes={sizes[variant]}
        alt=""
      />
    </span>
  );
}
