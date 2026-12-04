"use client";

// Asks the server for AI difficulty ratings for the issues on screen
// (in batches of 10), and remembers them. Until a rating arrives,
// or if AI fails, the simple estimated rating is used instead.

import { useEffect, useRef, useState } from "react";
import type { DifficultyInfo, FeedIssue } from "./types";

interface Rating {
  id: number;
  difficulty: DifficultyInfo["level"];
  reason: string;
  skills: string[];
  estimatedHours: number;
}

export function useAiDifficulty(issues: FeedIssue[], level: number) {
  const [ratings, setRatings] = useState<Record<string, DifficultyInfo>>({});
  const [failed, setFailed] = useState<Record<string, true>>({});
  const requested = useRef(new Set<string>());
  const k = (id: number) => `${id}:${level}`;

  useEffect(() => {
    const todo = issues.filter((i) => !requested.current.has(`${i.id}:${level}`));
    if (todo.length === 0) return;
    todo.forEach((i) => requested.current.add(`${i.id}:${level}`));

    for (let start = 0; start < todo.length; start += 10) {
      const batch = todo.slice(start, start + 10);
      fetch("/api/ai/difficulty", {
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
      })
        .then((r) => r.json())
        .then((data: { results?: Rating[] }) => {
          const got: Record<string, DifficultyInfo> = {};
          for (const r of data.results ?? []) {
            got[`${r.id}:${level}`] = {
              level: r.difficulty,
              reason: r.reason,
              skills: r.skills,
              estimatedHours: r.estimatedHours,
              estimated: false,
            };
          }
          setRatings((prev) => ({ ...prev, ...got }));
          // Anything without a rating keeps the estimate
          const missing = batch.filter((i) => !got[`${i.id}:${level}`]);
          if (missing.length) setFailed((prev) => ({ ...prev, ...Object.fromEntries(missing.map((i) => [`${i.id}:${level}`, true])) }));
        })
        .catch(() => {
          setFailed((prev) => ({ ...prev, ...Object.fromEntries(batch.map((i) => [`${i.id}:${level}`, true])) }));
        });
    }
  }, [issues, level]);

  return {
    /** AI rating if we have it, otherwise the estimated one */
    get: (issue: FeedIssue): DifficultyInfo | undefined => ratings[k(issue.id)] ?? issue.difficulty,
    pending: issues.some((i) => !ratings[k(i.id)] && !failed[k(i.id)]),
  };
}
