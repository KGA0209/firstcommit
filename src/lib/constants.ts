// Fixed lists used across the app.

export const YEARS = ["1st year", "2nd year", "3rd year", "4th year"] as const;

export const SUBJECTS = [
  "DSA",
  "OOP",
  "Web basics",
  "DBMS",
  "Git basics",
  "Python basics",
  "C programming",
  "Operating systems",
  "Computer networks",
  "Discrete maths",
];

export const DOMAINS = ["Web", "AI/ML", "Dev tools", "Mobile", "Data", "Any"];

// Languages a student can pick. The first six have a skill-check quiz.
export const LANGUAGES = [
  "Python",
  "JavaScript",
  "TypeScript",
  "Java",
  "C++",
  "Go",
  "C",
  "Rust",
  "HTML",
  "CSS",
  "Kotlin",
  "Dart",
  "PHP",
  "Ruby",
  "C#",
  "Swift",
];

// Repo topics (and description words) we use to match a domain.
export const DOMAIN_TOPICS: Record<string, string[]> = {
  Web: ["web", "react", "nextjs", "vue", "svelte", "angular", "frontend", "website", "webapp", "css", "html", "django", "flask", "fastapi", "nodejs", "express", "tailwindcss"],
  "AI/ML": ["machine-learning", "deep-learning", "ai", "artificial-intelligence", "llm", "nlp", "pytorch", "tensorflow", "computer-vision", "neural-network", "ml", "generative-ai"],
  "Dev tools": ["cli", "developer-tools", "devtools", "tooling", "linter", "testing", "vscode", "git", "terminal", "productivity", "build-tool", "automation", "github"],
  Mobile: ["android", "ios", "mobile", "flutter", "react-native", "kotlin", "swift", "mobile-app"],
  Data: ["data", "database", "data-science", "analytics", "pandas", "sql", "etl", "visualization", "data-engineering", "big-data", "data-analysis"],
};

// The main repo topics we search for on the Projects page (one search per topic, merged).
export const PROJECT_TOPICS: Record<string, string[]> = {
  Web: ["web", "react", "frontend"],
  "AI/ML": ["machine-learning", "deep-learning", "llm"],
  "Dev tools": ["cli", "developer-tools", "devtools"],
  Mobile: ["android", "flutter", "ios"],
  Data: ["data-science", "database", "data-engineering"],
};

// Repo languages that count as a domain match on their own.
export const DOMAIN_LANGUAGES: Record<string, string[]> = {
  Web: ["HTML", "CSS", "JavaScript", "TypeScript", "PHP", "Vue", "Svelte"],
  Mobile: ["Kotlin", "Swift", "Dart", "Objective-C"],
  Data: ["Jupyter Notebook", "R"],
  "AI/ML": ["Jupyter Notebook"],
};

// Brand colours for language dots (same idea as GitHub).
export const LANGUAGE_COLORS: Record<string, string> = {
  Python: "#3572A5",
  JavaScript: "#F1E05A",
  TypeScript: "#3178C6",
  Java: "#B07219",
  "C++": "#F34B7D",
  Go: "#00ADD8",
  C: "#555555",
  Rust: "#DEA584",
  HTML: "#E34C26",
  CSS: "#663399",
  Kotlin: "#A97BFF",
  Dart: "#00B4AB",
  PHP: "#4F5D95",
  Ruby: "#701516",
  "C#": "#178600",
  Swift: "#F05138",
};
