import { Search, BookOpen, Compass, ChevronDown } from "lucide-react";
import { Explorer } from "@/components/explorer";
import { Status } from "@/components/course/outline";
import { Kbd } from "@/components/ui/kbd";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";

const results = [
  [
    "Files multiniveaux à rétroaction",
    "Systèmes d’exploitation / Reprendre à l’étape 1",
    7,
  ],
  ["Bases de l’ordonnancement", "Systèmes d’exploitation / Ordonnancement", 0],
  ["Files de messages", "Systèmes d’exploitation / Concurrence", 5],
  ["Files et piles", "Algorithmique / Structures de données", 6],
] as const;

export default function SearchPage() {
  return (
    <>
      <div inert className="h-svh overflow-hidden">
        <Explorer />
      </div>
      <div className="scrim">
        <section
          className="search-panel"
          role="dialog"
          aria-modal="true"
          aria-label="Rechercher une leçon"
        >
          <div className="query">
            <Search size={24} />
            <Input value="files" readOnly aria-label="Recherche" />
            <Kbd>Échap</Kbd>
          </div>
          <Separator />
          <h1 className="eyebrow">4 leçons trouvées</h1>
          <ul>
            {results.map(([title, description, steps], i) => (
              <li key={title} aria-current={i === 0}>
                <span className="result-icon">
                  {i === 3 ? <Compass size={22} /> : <BookOpen size={22} />}
                </span>
                <div>
                  <h2>{title}</h2>
                  <p>{description}</p>
                </div>
                <span className="ml-auto flex shrink-0 items-center gap-4">
                  {steps ? `${steps} étapes` : <Status state="done" />}
                  {i === 0 && <Kbd>↵</Kbd>}
                </span>
              </li>
            ))}
          </ul>
          <Separator />
          <footer>
            <Kbd>↑</Kbd>
            <Kbd>↓</Kbd>Naviguer <Kbd>↵</Kbd>Ouvrir{" "}
            <span className="ml-auto flex items-center gap-2">
              Tous les thèmes <ChevronDown size={18} />
            </span>
          </footer>
        </section>
      </div>
    </>
  );
}
