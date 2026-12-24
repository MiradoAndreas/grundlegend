import Link from "next/link";
import { Explorer } from "@/components/explorer";
export default function Page() {
  return (
    <>
      <Explorer />
      <aside className="languages">
        <h2 className="eyebrow">Langue disponible</h2>
        <Link href="/">Français · Fermer</Link>
      </aside>
    </>
  );
}
