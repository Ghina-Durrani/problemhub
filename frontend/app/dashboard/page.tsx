import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";

import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ApiError, apiFetch } from "@/lib/api";
import { getAccessToken } from "@/lib/session";
import type { Me } from "@/lib/types";

export const metadata: Metadata = { title: "Dashboard", robots: { index: false } };

export default function DashboardPage() {
  return (
    <Suspense fallback={<div className="h-40 animate-pulse rounded-xl bg-muted" />}>
      <Dashboard />
    </Suspense>
  );
}

async function Dashboard() {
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

  const isStudent = me.role === "student";
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold">Hi, {me.name}</h1>
        <p className="text-muted-foreground">
          Signed in as a <strong>{isStudent ? "Student" : "Problem Submitter"}</strong>.
        </p>
      </div>
      {isStudent && !me.student_profile && (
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
      {isStudent && me.student_profile && (
        <p className="text-sm">
          Your public profile:{" "}
          <Link
            className="text-primary underline-offset-4 hover:underline"
            href={`/students/${me.student_profile.username}`}
          >
            /students/{me.student_profile.username}
          </Link>
        </p>
      )}
      <Card>
        <CardHeader>
          <CardTitle>{isStudent ? "My projects" : "My problems"}</CardTitle>
          <CardDescription>
            {isStudent
              ? "Your showcased projects will appear here."
              : "Problems you submit will appear here with their AI analysis status."}
          </CardDescription>
        </CardHeader>
      </Card>
      <Link
        href={isStudent ? "/problems" : "/problems/new"}
        className={buttonVariants({ className: "self-start" })}
      >
        {isStudent ? "Browse problems" : "Submit a problem"}
      </Link>
    </div>
  );
}
