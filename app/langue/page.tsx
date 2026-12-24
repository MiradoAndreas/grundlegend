import { Check } from "lucide-react";
import { Workspace } from "@/components/course/workspace";
const languages = [
  ["FR", "Français", ""],
  ["EN", "English", "Anglais"],
  ["ES", "Español", "Espagnol"],
  ["DE", "Deutsch", "Allemand"],
  ["PT", "Português", "Portugais"],
];
export default function LanguagePage() {
  return (
    <>
      <Workspace />
      <aside className="languages" aria-label="Langue du cours">
        <h2 className="eyebrow">Langue du cours</h2>
        <ul>
          {languages.map(([code, name, translation]) => (
            <li key={code} aria-current={code === "FR"}>
              <span>{code === "FR" ? <Check size={17} /> : code}</span>
              <span lang={code.toLowerCase()}>{name}</span>
              <small>{translation}</small>
            </li>
          ))}
        </ul>
      </aside>
    </>
  );
}
