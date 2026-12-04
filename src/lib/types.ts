// Shared types used by both the browser and the server routes.

export type Level = 1 | 2 | 3 | 4 | 5;

export type Year = "1st year" | "2nd year" | "3rd year" | "4th year";

export interface LanguageSkill {
  name: string;
  level: Level;
  fromGithub: boolean;
  quizScore?: number; // 0-5, only for the language used in the skill check
  repoCount?: number; // public repos in this language (from GitHub), used to explain the level
}

export interface SkillProfile {
  name: string;
  githubUsername?: string;
  avatarUrl?: string;
  year: Year;
  subjects: string[];
  domains: string[];
  languages: LanguageSkill[]; // first item = main language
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
}

export interface IssuesResponse {
  issues: FeedIssue[];
  totalCount: number;
  hasMore: boolean;
  page: number;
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
