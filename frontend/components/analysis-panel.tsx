import { SparklesIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { Analysis } from "@/lib/types";

/**
 * "AI-generated analysis" block — always visually separate from the user's original problem.
 * Phase 3: status display only. Phase 4 adds the full sections, live polling and retry.
 */
export function AnalysisPanel({ analysis }: { analysis: Analysis | null }) {
  return (
    <Card className="border-dashed">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <SparklesIcon className="size-4 text-primary" aria-hidden="true" />
          AI-generated analysis
          <Badge variant="outline">AI</Badge>
        </CardTitle>
        <CardDescription>
          Generated automatically to help students. It may contain mistakes — always check the
          original problem.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {!analysis || analysis.status === "pending" || analysis.status === "processing" ? (
          <div className="flex flex-col gap-2" aria-live="polite">
            <p className="text-sm font-medium">Analysis in progress…</p>
            <div className="h-3 w-3/4 animate-pulse rounded bg-muted" />
            <div className="h-3 w-2/3 animate-pulse rounded bg-muted" />
            <div className="h-3 w-1/2 animate-pulse rounded bg-muted" />
          </div>
        ) : analysis.status === "failed" ? (
          <p className="text-sm text-destructive">The analysis failed. It can be retried later.</p>
        ) : (
          <p className="whitespace-pre-line">{analysis.summary}</p>
        )}
      </CardContent>
    </Card>
  );
}
