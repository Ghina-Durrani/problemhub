import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { AnalysisStatusBadge, formatDate } from "@/components/problem-badges";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ApiError, apiFetch } from "@/lib/api";
import { getAccessToken } from "@/lib/session";
import type { Me, MyProblem } from "@/lib/types";

export const metadata: Metadata = { title: "Dashboard", robots: { index: false } };

export default function DashboardPage({ searchParams }: PageProps<"/dashboard">) {
  return (
    <Suspense fallback={<div className="h-40 animate-pulse rounded-xl bg-muted" />}>
      <Dashboard searchParams={searchParams} />
    </Suspense>
  );
}

async function Dashboard({ searchParams }: Pick<PageProps<"/dashboard">, "searchParams">) {
  const token = await getAccessToken();
  if (!token) redirect("/login?callbackUrl=/dashboard");

  // Always read the user from the backend (source of truth), not from the cookie.
  let me: Me;
  try {
    me = await apiFetch<Me>("/me", { token });
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) redirect("/login");
    throw error;
  }
  if (!me.role) redirect("/onboarding");
  const { deleted } = await searchParams;

  return (
    <div className="flex flex-col gap-6">
      {deleted && (
        <p role="status" className="rounded-lg bg-muted p-3 text-sm">
          The problem was deleted.
        </p>
      )}
      <div>
        <h1 className="text-2xl font-bold">Hi, {me.name}</h1>
        <p className="text-muted-foreground">
          Signed in as a <strong>{me.role === "student" ? "Student" : "Problem Submitter"}</strong>.
        </p>
      </div>
      {me.role === "student" ? <StudentDashboard me={me} /> : <SubmitterDashboard token={token} />}
    </div>
  );
}

async function SubmitterDashboard({ token }: { token: string }) {
  const problems = await apiFetch<MyProblem[]>("/me/problems", { token });
  return (
    <section className="flex flex-col gap-4" aria-labelledby="my-problems">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="my-problems" className="text-xl font-semibold">
          My problems ({problems.length})
        </h2>
        <Link href="/problems/new" className={buttonVariants()}>
          Submit a problem
        </Link>
      </div>
      {problems.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>No problems yet</CardTitle>
            <CardDescription>
              Post a problem you face. Students can turn it into their semester project or FYP.
            </CardDescription>
          </CardHeader>
        </Card>
      ) : (
        <ul className="flex flex-col gap-3">
          {problems.map((p) => (
            <li key={p.slug}>
              <Card>
                <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex min-w-0 flex-col gap-1.5">
                    <Link href={`/problems/${p.slug}`} className="truncate font-medium hover:underline">
                      {p.title}
                    </Link>
                    <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
                      <Badge variant="outline">{p.category.name}</Badge>
                      <AnalysisStatusBadge status={p.analysis_status} />
                      {p.is_hidden && <Badge variant="destructive">Hidden</Badge>}
                      <span>
                        {p.project_count} {p.project_count === 1 ? "project" : "projects"} ·{" "}
                        {formatDate(p.created_at)}
                      </span>
                    </div>
                  </div>
                  <Link href={`/problems/${p.slug}/edit`} className={buttonVariants({ variant: "outline", size: "sm" })}>
                    Edit
                  </Link>
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function StudentDashboard({ me }: { me: Me }) {
  return (
    <>
      {me.student_profile ? (
        <p className="text-sm">
          Your public profile:{" "}
          <Link className="text-primary underline-offset-4 hover:underline" href={`/students/${me.student_profile.username}`}>
            /students/{me.student_profile.username}
          </Link>
        </p>
      ) : (
        <Card className="border-primary/40 bg-primary/5">
          <CardHeader>
            <CardTitle>Complete your profile</CardTitle>
            <CardDescription>
              Add a username, skills and links so people can see who built their solution.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/settings?welcome=1" className={buttonVariants()}>
              Set up profile
            </Link>
          </CardContent>
        </Card>
      )}
      <Card>
        <CardHeader>
          <CardTitle>My projects</CardTitle>
          <CardDescription>Your showcased projects will appear here (Phase 6).</CardDescription>
        </CardHeader>
        <CardContent>
          <Link href="/problems" className={buttonVariants()}>
            Browse problems
          </Link>
        </CardContent>
      </Card>
    </>
  );
}
