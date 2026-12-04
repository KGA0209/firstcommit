"use client";

// Asks the server for AI difficulty ratings for the issues on screen,
// in batches of 10, ONE BATCH AT A TIME (so we don't hit the AI rate limit).
// Ratings are remembered in this browser for 24h (see aiCache.ts).
// Until a rating arrives, or if AI fails, the simple estimated rating is used.

import { useEffect, useRef, useState } from "react";
import { getAiCache, setAiCache } from "./aiCache";
import type { DifficultyInfo, FeedIssue } from "./types";

interface Rating {
  id: number;
  difficulty: DifficultyInfo["level"];
  reason: string;
  skills: string[];
  estimatedHours: number;
}

const cacheKey = (id: number, level: number) => `diff:${id}:${level}`;

async function rateBatch(batch: FeedIssue[], level: number): Promise<Record<string, DifficultyInfo>> {
  const r = await fetch("/api/ai/difficulty", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      level,
      issues: batch.map((i) => ({
        id: i.id,
        title: i.title,
        body: i.body.slice(0, 1500),
        labels: i.labels.map((l) => l.name),
        language: i.repoLanguage,
      })),
    }),
  });
  const data = (await r.json()) as { results?: Rating[] };
  const got: Record<string, DifficultyInfo> = {};
  for (const x of data.results ?? []) {
    const info: DifficultyInfo = {
      level: x.difficulty,
      reason: x.reason,
      skills: x.skills,
      estimatedHours: x.estimatedHours,
      estimated: false,
    };
    got[cacheKey(x.id, level)] = info;
    setAiCache(cacheKey(x.id, level), info);
  }
  return got;
}

export function useAiDifficulty(issues: FeedIssue[], level: number) {
  const [ratings, setRatings] = useState<Record<string, DifficultyInfo>>({});
  const [failed, setFailed] = useState<Record<string, true>>({});
  const requested = useRef(new Set<string>());
  const queue = useRef<Promise<void>>(Promise.resolve()); // batches run one after another

  useEffect(() => {
    const todo = issues.filter((i) => !requested.current.has(cacheKey(i.id, level)));
    if (todo.length === 0) return;
    todo.forEach((i) => requested.current.add(cacheKey(i.id, level)));

    // 1) ratings already saved in this browser
    const fromCache: Record<string, DifficultyInfo> = {};
    const need: FeedIssue[] = [];
    for (const i of todo) {
      const hit = getAiCache<DifficultyInfo>(cacheKey(i.id, level));
      if (hit) fromCache[cacheKey(i.id, level)] = hit;
      else need.push(i);
    }
    if (Object.keys(fromCache).length) queueMicrotask(() => setRatings((prev) => ({ ...prev, ...fromCache })));

    // 2) ask the AI for the rest, one batch at a time
    for (let start = 0; start < need.length; start += 10) {
      const batch = need.slice(start, start + 10);
      queue.current = queue.current.then(async () => {
        const got = await rateBatch(batch, level).catch(() => ({}) as Record<string, DifficultyInfo>);
        setRatings((prev) => ({ ...prev, ...got }));
        const missing = batch.filter((i) => !got[cacheKey(i.id, level)]);
        if (missing.length) {
          setFailed((prev) => ({ ...prev, ...Object.fromEntries(missing.map((i) => [cacheKey(i.id, level), true])) }));
        }
      });
    }
  }, [issues, level]);

  return {
    /** AI rating if we have it, otherwise the estimated one */
    get: (issue: FeedIssue): DifficultyInfo | undefined => ratings[cacheKey(issue.id, level)] ?? issue.difficulty,
    pending: issues.some((i) => !ratings[cacheKey(i.id, level)] && !failed[cacheKey(i.id, level)]),
  };
}
