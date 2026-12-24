"use client";

import { useSyncExternalStore } from "react";

interface CategoryNavProps {
  categories: { name: string; slug: string }[];
}

function subscribeToFragment(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

function getFragment() {
  return window.location.hash;
}

function getServerFragment() {
  return "";
}

export function CategoryNav({ categories }: CategoryNavProps) {
  const fragment = useSyncExternalStore(
    subscribeToFragment,
    getFragment,
    getServerFragment,
  );

  if (categories.length === 0) {
    return null;
  }

  return (
    <nav
      aria-label="Categorías del menú"
      className="sticky top-[calc(var(--site-header-height)+env(safe-area-inset-top))] z-20 -mx-4 overflow-x-auto overscroll-x-contain px-4 scrollbar-none sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8 [&::-webkit-scrollbar]:hidden"
    >
      <ul className="flex w-max gap-2 py-4 pr-4 sm:pr-6 lg:pr-8">
        {categories.map((category) => (
          <li key={category.slug}>
            <a
              href={`#${category.slug}`}
              aria-current={
                fragment === `#${category.slug}` ? "location" : undefined
              }
              className="inline-flex min-h-11 items-center rounded-full border border-input bg-card px-4 text-sm font-medium text-card-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-[current=location]:border-peephole aria-[current=location]:bg-peephole/15 aria-[current=location]:underline aria-[current=location]:underline-offset-4"
            >
              {category.name}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
