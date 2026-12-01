import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";

// Phase 0 placeholder. Full home page (search box, latest problems, how-it-works) in Phase 5.
export default function Home() {
  return (
    <section className="flex flex-col items-center gap-6 py-16 text-center">
      <h1 className="max-w-2xl text-4xl font-bold tracking-tight sm:text-5xl">
        Turn real problems into real projects
      </h1>
      <p className="max-w-xl text-lg text-muted-foreground">
        People share problems they face every day. Students pick one, build a solution, and
        showcase it.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link href="/problems" className={buttonVariants({ size: "lg" })}>
          Browse problems
        </Link>
        <Link href="/problems/new" className={buttonVariants({ size: "lg", variant: "outline" })}>
          Submit a problem
        </Link>
      </div>
    </section>
  );
}
