"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { BookOpen, ChevronDown, Compass, Globe, Search } from "lucide-react";
import { Kbd } from "@/components/ui/kbd";
import { Button } from "@/components/ui/button";

export function Header({
  course = false,
  menu,
}: {
  course?: boolean;
  menu?: React.ReactNode;
}) {
  const router = useRouter();
  useEffect(() => {
    function search(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        router.push("/recherche");
      }
    }
    window.addEventListener("keydown", search);
    return () => window.removeEventListener("keydown", search);
  }, [router]);
  return (
    <header className="flex min-h-19 flex-wrap items-center gap-x-3 border-b px-4 lg:px-9">
      <div className="mr-auto flex h-16 items-center gap-3 text-[23px] font-bold tracking-[-.04em] md:mr-6 lg:mr-10">
        <svg width="36" height="36" viewBox="0 0 36 36" aria-hidden>
          <path fill="#ffbb80" d="M18 0 35 9 18 18 1 9Z" />
          <path
            fill="currentColor"
            className="text-primary"
            d="M1 12 17 21V36L1 27Z"
          />
          <path fill="#ea7338" d="M19 21 35 12V17L26 22V25L35 20V27L19 36Z" />
        </svg>
        Grundlegend
      </div>
      <nav className="order-last flex w-full gap-8 text-base font-medium text-muted-foreground md:order-none md:mr-auto md:w-auto">
        {menu}
        {(
          [
            ["Explorer", Compass],
            ["Mon cours", BookOpen],
          ] as const
        ).map(([name, Icon], i) => (
          <Link
            href={i ? "/lecon" : "/"}
            key={name}
            aria-current={i === Number(course) ? "page" : undefined}
            className="-mb-px flex h-12 items-center gap-2.5 border-b-3 border-transparent aria-[current=page]:border-primary aria-[current=page]:text-primary md:h-19"
          >
            <Icon size={20} />
            {name}
          </Link>
        ))}
      </nav>
      <Button
        variant="outline"
        aria-label="Rechercher une leçon"
        onClick={() => router.push("/recherche")}
        className="search-trigger"
      >
        <Search />
        <span className="hidden lg:inline">Rechercher une leçon</span>
        <Kbd className="ml-auto max-lg:hidden">Ctrl K</Kbd>
      </Button>
      <Button
        variant="outline"
        onClick={() => router.push("/langue")}
        className="language-trigger"
      >
        <Globe />
        FR
        <ChevronDown />
      </Button>
    </header>
  );
}
