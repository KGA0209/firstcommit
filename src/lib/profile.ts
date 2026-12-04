"use client";

import { KEYS, readJSON, removeKey, useStored, writeJSON } from "./storage";
import type { DifficultyInfo, FeedIssue, SavedIssue, SkillProfile } from "./types";

// ---- Skill profile ----------------------------------------------------------

export function saveProfile(profile: SkillProfile) {
  return writeJSON(KEYS.profile, profile);
}

export function clearProfile() {
  removeKey(KEYS.profile);
}

/** undefined = still loading, null = no profile yet */
export function useProfile(): SkillProfile | null | undefined {
  return useStored<SkillProfile | null>(KEYS.profile, null);
}

export function mainLanguage(profile: SkillProfile) {
  return profile.languages[0];
}

// ---- Saved issues (My Journey) ---------------------------------------------

const EMPTY: SavedIssue[] = [];

export function useSavedIssues(): SavedIssue[] | undefined {
  return useStored<SavedIssue[]>(KEYS.savedIssues, EMPTY);
}

export function getSavedIssues(): SavedIssue[] {
  const list = readJSON<SavedIssue[]>(KEYS.savedIssues, []);
  return Array.isArray(list) ? list : [];
}

export function saveIssue(issue: FeedIssue, difficulty?: DifficultyInfo) {
  const list = getSavedIssues();
  if (list.some((s) => s.key === issue.key)) return true;
  const now = new Date().toISOString();
  const saved: SavedIssue = {
    key: issue.key,
    title: issue.title,
    url: issue.url,
    repo: `${issue.owner}/${issue.repo}`,
    language: issue.repoLanguage ?? undefined,
    difficulty: difficulty?.level,
    status: "interested",
    checklist: {},
    savedAt: now,
    updatedAt: now,
  };
  return writeJSON(KEYS.savedIssues, [saved, ...list]);
}

export function unsaveIssue(key: string) {
  return writeJSON(
    KEYS.savedIssues,
    getSavedIssues().filter((s) => s.key !== key),
  );
}
