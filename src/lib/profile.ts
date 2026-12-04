"use client";

import { KEYS, readJSON, removeKey, useStored, writeJSON } from "./storage";
import type { DifficultyInfo, FeedIssue, JourneyStatus, LanguageSkill, Level, SavedIssue, SkillProfile } from "./types";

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

/** Fill an EMPTY journey with example issues (demo mode). Never touches a journey that has items. */
export function seedSavedIssues(items: SavedIssue[]) {
  if (getSavedIssues().length > 0) return false;
  return writeJSON(KEYS.savedIssues, items);
}

/** Save an issue from the detail page (if not saved yet). */
export function saveIssueDetail(issue: {
  key: string;
  title: string;
  url: string;
  owner: string;
  repo: string;
  language?: string | null;
  difficulty?: DifficultyInfo["level"];
}, status: JourneyStatus = "interested") {
  const list = getSavedIssues();
  if (list.some((s) => s.key === issue.key)) return true;
  const now = new Date().toISOString();
  return writeJSON(KEYS.savedIssues, [
    {
      key: issue.key,
      title: issue.title,
      url: issue.url,
      repo: `${issue.owner}/${issue.repo}`,
      language: issue.language ?? undefined,
      difficulty: issue.difficulty,
      status,
      checklist: {},
      savedAt: now,
      updatedAt: now,
    } satisfies SavedIssue,
    ...list,
  ]);
}

/** Change fields of a saved issue (status, checklist, ...). */
export function updateSavedIssue(key: string, patch: Partial<Pick<SavedIssue, "status" | "checklist" | "difficulty">>) {
  return writeJSON(
    KEYS.savedIssues,
    getSavedIssues().map((s) => (s.key === key ? { ...s, ...patch, updatedAt: new Date().toISOString() } : s)),
  );
}

export interface LevelUp {
  language: string;
  level: number;
  maxed: boolean; // was already Level 5
}

/**
 * Change a saved issue's status. The first time an issue is set to "merged",
 * the student gets +1 level in that issue's language (max 5) and we celebrate.
 */
export function setIssueStatus(key: string, status: JourneyStatus): LevelUp | null {
  const item = getSavedIssues().find((s) => s.key === key);
  if (!item) return null;
  const giveLevelUp = status === "merged" && !item.levelUpGiven;
  writeJSON(
    KEYS.savedIssues,
    getSavedIssues().map((s) =>
      s.key === key
        ? { ...s, status, levelUpGiven: s.levelUpGiven || giveLevelUp, updatedAt: new Date().toISOString() }
        : s,
    ),
  );
  if (!giveLevelUp) return null;

  const profile = readJSON<SkillProfile | null>(KEYS.profile, null);
  const language = item.language || profile?.languages[0]?.name;
  if (!profile || !language) {
    celebrate({ title: "Merged! 🎉", message: "Your first contribution is in. Amazing work." });
    return null;
  }
  const current = profile.languages.find((l) => l.name === language);
  const oldLevel = current?.level ?? 1;
  const level = Math.min(5, oldLevel + 1) as Level;
  const updated: LanguageSkill = current
    ? { ...current, level, mergedCount: (current.mergedCount ?? 0) + 1 }
    : { name: language, level, fromGithub: false, mergedCount: 1 };
  saveProfile({
    ...profile,
    languages: current ? profile.languages.map((l) => (l.name === language ? updated : l)) : [...profile.languages, updated],
    updatedAt: new Date().toISOString(),
  });
  const result: LevelUp = { language, level, maxed: oldLevel >= 5 };
  celebrate(
    result.maxed
      ? { title: "Merged! 🎉", message: `${language} is already at the top level (5). You're on fire.` }
      : { title: "Level up!", message: `${language} is now Level ${level}.`, level },
  );
  return result;
}

// ---- Celebration (confetti + message), shown by <Celebration /> in Providers ----

export interface CelebrateDetail {
  title: string;
  message: string;
  level?: number;
}

export function celebrate(detail: CelebrateDetail) {
  window.dispatchEvent(new CustomEvent<CelebrateDetail>("fc-celebrate", { detail }));
}

export const STATUS_LABELS: Record<JourneyStatus, string> = {
  interested: "Interested",
  working: "Working",
  pr_opened: "PR opened",
  merged: "Merged",
};
