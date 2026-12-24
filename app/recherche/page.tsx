"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Search, BookOpen } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Kbd } from "@/components/ui/kbd";
import { Separator } from "@/components/ui/separator";

type Result = {
  title: string;
  lesson: string;
  slug: string;
  chapter: string | null;
};
const path = (item: Result) =>
  "/lecon/" + item.slug + (item.chapter ? "/" + item.chapter : "");
export default function SearchPage() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [items, setItems] = useState<Result[]>([]);
  const [status, setStatus] = useState("Recherche…");
  const [index, setIndex] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const response = await fetch(
          "/api/recherche?q=" + encodeURIComponent(query),
          { signal: controller.signal },
        );
        if (!response.ok) throw Error();
        const data: Result[] = await response.json();
        if (controller.signal.aborted) return;
        setItems(data);
        setStatus(
          data.length
            ? data.length + " résultat" + (data.length > 1 ? "s" : "")
            : "Aucun résultat",
        );
      } catch {
        if (!controller.signal.aborted)
          setStatus("Recherche indisponible. Réessayez.");
      }
    }, 200);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);
  return (
    <main
      className="scrim"
      onKeyDown={(e) => {
        if (e.key === "Escape") router.push("/");
      }}
    >
      <section className="search-panel" aria-label="Rechercher une leçon">
        <div className="query">
          <Search size={24} />
          <Input
            autoFocus
            placeholder="Leçon, chapitre ou mot-clé"
            aria-label="Recherche"
            value={query}
            onChange={(e) => {
              setItems([]);
              setIndex(0);
              setStatus("Recherche…");
              setQuery(e.target.value);
            }}
            onKeyDown={(e) => {
              if (!items.length) return;
              if (e.key === "Enter") router.push(path(items[index]));
              if (["ArrowDown", "ArrowUp"].includes(e.key)) {
                e.preventDefault();
                const next =
                  (index + (e.key === "ArrowDown" ? 1 : -1) + items.length) %
                  items.length;
                setIndex(next);
                document
                  .getElementById("item-" + next)
                  ?.scrollIntoView({ block: "nearest" });
              }
            }}
          />
          <Link href="/" aria-label="Fermer">
            <Kbd>Échap</Kbd>
          </Link>
        </div>
        <Separator />
        <h1 className="eyebrow" aria-live="polite">
          {status}
        </h1>
        <ul className="max-h-[55dvh] overflow-y-auto">
          {items.map((item, i) => (
            <li
              id={"item-" + i}
              key={path(item)}
              aria-current={i === index}
              onMouseEnter={() => setIndex(i)}
            >
              <Link
                href={path(item)}
                className="flex w-full items-center gap-4"
              >
                <span className="result-icon">
                  <BookOpen />
                </span>
                <div>
                  <h2>{item.title}</h2>
                  <p>{item.lesson}</p>
                </div>
                {i === index && <Kbd className="ml-auto">↵</Kbd>}
              </Link>
            </li>
          ))}
        </ul>
        <Separator />
        <footer>
          <Kbd>↑</Kbd>
          <Kbd>↓</Kbd>Naviguer <Kbd>↵</Kbd>Ouvrir
        </footer>
      </section>
    </main>
  );
}
