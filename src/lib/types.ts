// Shared types used by both the browser and the server routes.

import type { IssueLanguage } from "./issueLanguages";
import type { ReadinessResult, SkillCheckResult } from "./quiz";

export type Level = 1 | 2 | 3 | 4 | 5;

export type Year = "1st year" | "2nd year" | "3rd year" | "4th year";

export interface LanguageSkill {
  name: string;
  level: Level;
  fromGithub: boolean;
  skillCheck?: SkillCheckResult; // last adaptive skill check in this language (topics, accuracy, hardest level)
  quizScore?: number; // OLD 5-question check (0-5), kept only for profiles saved before the adaptive check
  repoCount?: number; // public repos in this language (from GitHub), used to explain the level
  mergedCount?: number; // merged PRs marked in My Journey (+1 level each)
}

export interface SkillProfile {
  name: string;
  githubUsername?: string;
  avatarUrl?: string;
  year: Year;
  subjects: string[];
  domains: string[];
  languages: LanguageSkill[]; // first item = main language
  issueLanguage?: IssueLanguage; // human language of issues to show (default "en" = English)
  readiness?: ReadinessResult; // open-source readiness questions from the skill check
  isDemo?: boolean;
  createdAt: string;
  updatedAt: string;
}

export type JourneyStatus = "interested" | "working" | "pr_opened" | "merged";

export type Difficulty = "Easy" | "Medium" | "Hard";

export interface SavedIssue {
  key: string; // "owner/repo#number"
  title: string;
  url: string;
  repo: string;
  language?: string;
  difficulty?: Difficulty;
  status: JourneyStatus;
  checklist: Record<string, boolean>;
  levelUpGiven?: boolean; // true once this issue's merge has given a level-up (only once per issue)
  savedAt: string;
  updatedAt: string;
}

export interface IssueLabel {
  name: string;
  color: string;
}

export interface DifficultyInfo {
  level: Difficulty;
  reason: string;
  estimated: boolean; // true = simple rule-based guess, false = AI rating
  skills?: string[];
  estimatedHours?: number;
}

// One issue as shown in the feed.
export interface FeedIssue {
  id: number;
  key: string;
  owner: string;
  repo: string;
  number: number;
  title: string;
  url: string;
  body: string; // trimmed
  labels: IssueLabel[];
  comments: number;
  createdAt: string;
  updatedAt: string;
  repoStars: number;
  repoLanguage: string | null;
  repoDescription: string;
  repoTopics: string[];
  difficulty?: DifficultyInfo;
  domainMatch?: string; // set when the repo matches the chosen domain (e.g. "Web")
  lang?: string; // human language of the issue text, e.g. "en", "zh" ("und" = not sure)
}

export interface IssuesResponse {
  issues: FeedIssue[];
  totalCount: number;
  hasMore: boolean;
  page: number;
  source: "live" | "fallback";
  note?: string;
  issueLanguage?: IssueLanguage; // the issue-language filter used
  otherLanguageCount?: number; // issues on this page hidden because they're in another language
}

export interface Project {
  id: number;
  fullName: string; // "owner/name"
  owner: string;
  name: string;
  avatarUrl: string;
  description: string;
  stars: number;
  language: string | null;
  topics: string[];
  goodFirstIssues: number | null; // null = we couldn't count them (no GITHUB_TOKEN)
  url: string;
  pushedAt: string;
}

export interface ProjectsResponse {
  projects: Project[];
  source: "live" | "fallback";
  note?: string;
}

export interface GithubUserResponse {
  login: string;
  name: string | null;
  avatarUrl: string;
  publicRepos: number;
  languages: { name: string; count: number }[];
}

// ---- Issue detail page (Phase 2) ----------------------------------------------

export interface IssueComment {
  author: string;
  body: string;
  createdAt: string;
}

export interface IssueDetail {
  id: number;
  key: string;
  owner: string;
  repo: string;
  number: number;
  title: string;
  url: string;
  body: string;
  state: string; // "open" | "closed"
  assignee: string | null;
  author: string;
  labels: IssueLabel[];
  comments: number;
  topComments: IssueComment[];
  createdAt: string;
  updatedAt: string;
  repoInfo: {
    description: string;
    stars: number;
    language: string | null;
    defaultBranch: string;
    url: string;
    topics: string[];
  };
  readme: string; // trimmed
  contributing: string; // trimmed, "" if none
  lang: string; // human language of the issue text, e.g. "en" ("und" = not sure)
  source: "live" | "fallback";
}

export interface Explanation {
  summary: string;
  whatToDo: string[];
  likelyFiles: string[];
  conceptsToKnow: { name: string; why: string }[];
  setupSteps: string[];
  questionsForMaintainer: string[];
}

export interface ExplainResponse {
  explanation: Explanation;
  source: "ai" | "saved" | "basic"; // basic = simple guide made without AI
  note?: string;
  aiBusy?: boolean; // true when AI failed and this is a fallback (the page retries once by itself)
}

export interface ChatMessage {
  role: "user" | "model";
  text: string;
}

export interface TranslateResponse {
  title: string;
  body: string;
  from: string; // language code the issue was written in, e.g. "zh"
}
