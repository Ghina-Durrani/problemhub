import { NextResponse } from "next/server";

import { ApiError, apiFetch } from "@/lib/api";
import type { Analysis } from "@/lib/types";

/**
 * Same-origin proxy for polling the AI analysis status from the browser
 * (no CORS, backend URL stays internal). Never cached.
 */
export async function GET(_request: Request, ctx: RouteContext<"/api/analysis/[slug]">) {
  const { slug } = await ctx.params;
  if (!/^[a-z0-9-]{1,80}$/.test(slug)) {
    return NextResponse.json({ detail: "Not found" }, { status: 404 });
  }
  try {
    const analysis = await apiFetch<Analysis>(`/problems/${slug}/analysis`);
    return NextResponse.json(analysis, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    const status = error instanceof ApiError && error.status === 404 ? 404 : 502;
    return NextResponse.json({ detail: "Unavailable" }, { status });
  }
}
