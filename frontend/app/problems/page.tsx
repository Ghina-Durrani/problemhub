import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { Pagination } from "@/components/pagination";
import { ProblemCard } from "@/components/problem-card";
import { buttonVariants } from "@/components/ui/button";
import { getCategories, getProblems } from "@/lib/problems";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Browse problems",
  description: "Real-world problems posted by people, waiting for student-built solutions.",
  alternates: { canonical: "/problems" },
};

// Phase 3: category filter + pagination. Phase 5 adds keyword search, complexity filter, sorting.

export default function ProblemsPage({ searchParams }: PageProps<"/problems">) {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-bold">Browse problems</h1>
        <p className="text-muted-foreground">
          Pick a real problem for your semester project or FYP.
        </p>
      </div>
      <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-muted" />}>
        <ProblemList searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

function single(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

async function ProblemList({ searchParams }: Pick<PageProps<"/problems">, "searchParams">) {
  const params = await searchParams;
  const categories = await getCategories();
  const categorySlug = single(params.category);
  const category = categories.find((c) => c.slug === categorySlug)?.slug;
  const page = Math.min(Math.max(Number.parseInt(single(params.page) ?? "1", 10) || 1, 1), 1000);
  const data = await getProblems({ page, category });

  const href = (p: { page?: number; category?: string }) => {
    const q = new URLSearchParams();
    if (p.category) q.set("category", p.category);
    if (p.page && p.page > 1) q.set("page", String(p.page));
    const s = q.toString();
    return s ? `/problems?${s}` : "/problems";
  };

  return (
    <>
      <nav aria-label="Categories" className="flex flex-wrap gap-2">
        <FilterLink href={href({})} active={!category}>
          All
        </FilterLink>
        {categories.map((c) => (
          <FilterLink key={c.slug} href={href({ category: c.slug })} active={category === c.slug}>
            {c.name}
          </FilterLink>
        ))}
      </nav>

      {data.items.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed p-12 text-center">
          <p className="text-lg font-medium">No problems here yet</p>
          <p className="text-muted-foreground">
            {category ? "Try another category, or be the first to post one." : "Be the first to post one!"}
          </p>
          <Link href="/problems/new" className={buttonVariants()}>
            Submit a problem
          </Link>
        </div>
      ) : (
        <>
          <p className="text-sm text-muted-foreground">
            {data.total} {data.total === 1 ? "problem" : "problems"}
          </p>
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data.items.map((p) => (
              <li key={p.slug}>
                <ProblemCard problem={p} />
              </li>
            ))}
          </ul>
          <Pagination
            page={data.page}
            total={data.total}
            pageSize={data.page_size}
            hrefFor={(p) => href({ page: p, category })}
          />
        </>
      )}
    </>
  );
}

function FilterLink({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cn(buttonVariants({ variant: active ? "default" : "outline", size: "sm" }), "rounded-full")}
    >
      {children}
    </Link>
  );
}
