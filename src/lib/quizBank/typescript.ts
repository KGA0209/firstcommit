// TypeScript skill-check questions. options[0] is always the correct answer (the app shuffles them).
// "output"/"read" answers were checked by compiling with tsc and running the result;
// type-error questions were checked with tsc --strict.

import type { QuizBank } from "../quiz";

export const TYPESCRIPT: QuizBank = {
  language: "TypeScript",
  codeLang: "typescript",
  topics: {
    types: "Basic types",
    interfaces: "Interfaces & types",
    unions: "Unions & narrowing",
    generics: "Generics & utility types",
    functions: "Typed functions",
    async: "Async code",
    classes: "Classes",
    tooling: "tsconfig & tooling",
  },
  questions: [
    // ---- Level 1: basics ----
    {
      id: "ts-1-1", level: 1, topic: "types", type: "bug",
      question: "What does TypeScript say about this code?",
      code: `let stars: number = 10;\nstars = "ten";`,
      options: [
        "Error: Type 'string' is not assignable to type 'number'",
        "Nothing, it compiles fine",
        `It quietly turns "ten" into 10`,
        "Error: let can't have a type",
      ],
      explanation: "stars was declared as a number, so TypeScript won't let you put a string in it.",
    },
    {
      id: "ts-1-2", level: 1, topic: "interfaces", type: "bug",
      question: "Why does TypeScript complain here?",
      code: `interface Issue {\n  id: number;\n  title: string;\n  labels: string[];\n}\n\nconst issue: Issue = { id: 1, title: "Fix typo" };`,
      options: [
        "labels is missing, and Issue says it's required",
        "id must be a string",
        "Interfaces can't describe objects",
        "title is too short",
      ],
      explanation: "Every property without a ? is required. Add labels: [] or make it optional with labels?: string[].",
    },
    {
      id: "ts-1-3", level: 1, topic: "types", type: "output",
      question: "What gets logged?",
      code: `const tags: string[] = ["bug"];\ntags.push("docs");\nconsole.log(tags.length);`,
      options: ["2", "1", "Error: tags is const", "undefined"],
      explanation: "const stops you from reassigning tags, but you can still add items to the array.",
    },
    {
      id: "ts-1-4", level: 1, topic: "unions", type: "concept",
      question: "Which value can a Status variable hold?",
      code: `type Status = "open" | "closed";`,
      options: [`"open"`, `"Open"`, "true", `"merged"`],
      explanation: `A union of string literals allows exactly those strings, with the same spelling and case.`,
    },
    {
      id: "ts-1-5", level: 1, topic: "functions", type: "fix",
      question: "TypeScript says 'greeting' is possibly 'undefined'. Which change fixes it best?",
      code: "function greet(name: string, greeting?: string) {\n  return `${greeting.toUpperCase()}, ${name}`;\n}",
      options: [
        `Replace greeting?: string with greeting = "Hello"`,
        "Remove the type from name",
        "Change name to type any",
        "Call toUpperCase() on name instead",
      ],
      explanation: "A default value means greeting is always a string inside the function.",
    },
    {
      id: "ts-1-6", level: 1, topic: "interfaces", type: "output",
      question: "What gets logged?",
      code: `interface User {\n  name: string;\n  bio?: string;\n}\n\nconst u: User = { name: "Asha" };\nconsole.log(u.bio ?? "No bio yet");`,
      options: ["No bio yet", "undefined", "Error: bio is missing", `""`],
      explanation: "bio is optional, so it's undefined here, and ?? uses the fallback text.",
    },
    {
      id: "ts-1-7", level: 1, topic: "tooling", type: "concept",
      question: "What does running tsc do?",
      options: [
        "Checks the types and turns .ts files into .js files",
        "Runs the project's tests",
        "Installs TypeScript packages",
        "Formats the code",
      ],
      explanation: "tsc is the TypeScript compiler: it type-checks your code and outputs plain JavaScript.",
    },
    {
      id: "ts-1-8", level: 1, topic: "types", type: "concept",
      question: "What does the type any do?",
      options: [
        "Turns off type checking for that value",
        "Makes the value read-only",
        "Allows only numbers and strings",
        "Makes the value optional",
      ],
      explanation: "With any, TypeScript stops checking, so mistakes slip through. Prefer a real type or unknown.",
    },
    {
      id: "ts-1-9", level: 1, topic: "functions", type: "output",
      question: "What gets logged?",
      code: `const add = (a: number, b: number = 1): number => a + b;\nconsole.log(add(4), add(4, 4));`,
      options: ["5 8", "4 8", "NaN 8", "5 5"],
      explanation: "b defaults to 1 when you leave it out: 4 + 1 = 5, then 4 + 4 = 8.",
    },

    // ---- Level 2: intermediate ----
    {
      id: "ts-2-1", level: 2, topic: "unions", type: "read",
      question: "What gets logged?",
      code: "function label(value: string | number): string {\n  if (typeof value === \"number\") {\n    return `#${value}`;\n  }\n  return value.toUpperCase();\n}\n\nconsole.log(label(42), label(\"bug\"));",
      options: ["#42 BUG", "42 bug", "#42 #bug", "Error: toUpperCase doesn't exist on number"],
      explanation: "typeof narrows the type: after the if, TypeScript knows value must be a string.",
    },
    {
      id: "ts-2-2", level: 2, topic: "generics", type: "output",
      question: "What gets logged?",
      code: `function first<T>(items: T[]): T | undefined {\n  return items[0];\n}\n\nconst id = first([7, 8, 9]);\nconsole.log(id, first([]));`,
      options: ["7 undefined", "7 null", "[7] []", "Error"],
      explanation: "T is worked out from the argument (number here). An empty array has no first item, so it's undefined.",
    },
    {
      id: "ts-2-3", level: 2, topic: "generics", type: "concept",
      question: "What is Partial<Issue>?",
      code: `interface Issue {\n  id: number;\n  title: string;\n}\n\nfunction update(id: number, changes: Partial<Issue>) { /* ... */ }`,
      options: [
        "The same shape as Issue, but every property is optional",
        "Only half of the properties of Issue",
        "Issue without its methods",
        "An array of Issue",
      ],
      explanation: "Partial<T> makes all properties optional, which is handy for \"update only these fields\".",
    },
    {
      id: "ts-2-4", level: 2, topic: "async", type: "bug",
      question: "TypeScript says Property 'name' does not exist on type 'Promise<User>'. What's wrong?",
      code: "async function getUser(name: string): Promise<User> {\n  const res = await fetch(`/api/users/${name}`);\n  return res.json();\n}\n\nconst user = getUser(\"asha\");\nconsole.log(user.name);",
      options: [
        `getUser is async, so you need await getUser("asha")`,
        "User has no name field",
        "fetch can't be used in TypeScript",
        "res.json() must be res.text()",
      ],
      explanation: "An async function returns a Promise. await unwraps it to the User inside.",
    },
    {
      id: "ts-2-5", level: 2, topic: "unions", type: "bug",
      question: "Which line has the type error, and why?",
      code: `type Shape =\n  | { kind: "circle"; r: number }\n  | { kind: "square"; size: number };\n\nfunction area(s: Shape) {\n  if (s.kind === "circle") return Math.PI * s.r ** 2;\n  return s.r * s.r;\n}`,
      options: [
        "The last line: there s is a square, which has size, not r",
        "The first line: kind can't be a string",
        "Math.PI isn't allowed in TypeScript",
        "Shape must be an interface",
      ],
      explanation: "After the circle check, TypeScript narrows s to the square type, which has no r.",
    },
    {
      id: "ts-2-6", level: 2, topic: "classes", type: "output",
      question: "What gets logged?",
      code: `class Repo {\n  constructor(public name: string, private stars = 0) {}\n\n  star() {\n    this.stars++;\n    return this.stars;\n  }\n}\n\nconst r = new Repo("fc");\nr.star();\nconsole.log(r.name, r.star());`,
      options: ["fc 2", "fc 1", "undefined 2", "Error: stars is private"],
      explanation: "public/private in the constructor create fields automatically. star() runs twice, so stars is 2.",
    },
    {
      id: "ts-2-7", level: 2, topic: "tooling", type: "concept",
      question: `What does "strict": true in tsconfig.json do?`,
      options: [
        "Turns on a group of stricter checks, like null checks and no implicit any",
        "Fails the build when the README has warnings",
        "Forbids using npm packages",
        "Makes the code run only in browsers",
      ],
      explanation: "strict turns on checks such as strictNullChecks and noImplicitAny, which catch many bugs early.",
    },
    {
      id: "ts-2-8", level: 2, topic: "functions", type: "read",
      question: "What gets logged?",
      code: `function retry<T>(fn: () => T, times: number): T {\n  let lastError: unknown;\n  for (let i = 0; i < times; i++) {\n    try {\n      return fn();\n    } catch (e) {\n      lastError = e;\n    }\n  }\n  throw lastError;\n}\n\nlet calls = 0;\nconst value = retry(() => {\n  calls++;\n  if (calls < 3) throw new Error("busy");\n  return "ok";\n}, 5);\nconsole.log(value, calls);`,
      options: ["ok 3", "ok 5", "Error: busy", "ok 1"],
      explanation: "The first two calls throw, so retry tries again. The third call returns \"ok\" and the loop stops.",
    },

    // ---- Level 3: advanced ----
    {
      id: "ts-3-1", level: 3, topic: "generics", type: "concept",
      question: "What does K extends keyof T guarantee?",
      code: `function getProp<T, K extends keyof T>(obj: T, key: K): T[K] {\n  return obj[key];\n}`,
      options: [
        "key must be one of the property names of obj",
        "key must be a number",
        "obj must have exactly one property",
        "The return type is always string",
      ],
      explanation: "keyof T is the union of T's property names, so a typo in key is caught, and T[K] is that property's type.",
    },
    {
      id: "ts-3-2", level: 3, topic: "unions", type: "concept",
      question: "What is the type Level?",
      code: `const LEVELS = ["easy", "medium", "hard"] as const;\ntype Level = (typeof LEVELS)[number];`,
      options: [`"easy" | "medium" | "hard"`, "string", "string[]", "number"],
      explanation: "as const keeps the exact strings, and [number] takes the type of any item, giving a union.",
    },
    {
      id: "ts-3-3", level: 3, topic: "async", type: "output",
      question: "What gets logged?",
      code: `async function load(): Promise<string> {\n  throw new Error("offline");\n}\n\nasync function main() {\n  try {\n    const p = load();\n    console.log("started");\n    await p;\n  } catch (e) {\n    console.log("caught", (e as Error).message);\n  }\n}\nmain();`,
      options: ["started, then caught offline", "caught offline only", "started, then an unhandled error", "caught offline, then started"],
      explanation: "An async function never throws right away; it returns a rejected promise. The error appears at await, inside the try.",
    },
    {
      id: "ts-3-4", level: 3, topic: "interfaces", type: "fix",
      question: "TypeScript complains about timeout. What's the right fix if connect really supports a timeout?",
      code: `interface Options {\n  retries: number;\n}\n\nfunction connect(o: Options) { /* ... */ }\n\nconnect({ retries: 3, timeout: 500 });`,
      options: [
        "Add timeout?: number to the Options interface",
        "Change retries to a string",
        "Make connect return something",
        "Cast the object to any",
      ],
      explanation: "Object literals are checked for extra properties. Describe the real option in the type (casting to any just hides it).",
    },
    {
      id: "ts-3-5", level: 3, topic: "classes", type: "bug",
      question: "What happens with the last line?",
      code: `class Config {\n  readonly apiUrl: string;\n  constructor(url: string) {\n    this.apiUrl = url;\n  }\n}\n\nconst c = new Config("https://api.github.com");\nc.apiUrl = "http://localhost";`,
      options: [
        "Type error: apiUrl is read-only after the constructor",
        "It works and changes the URL",
        "It throws an error when the code runs",
        "readonly only works on numbers",
      ],
      explanation: "readonly fields can be set only in the constructor. TypeScript stops later assignments.",
    },
    {
      id: "ts-3-6", level: 3, topic: "generics", type: "read",
      question: "What gets logged?",
      code: `type Issue = { id: number; label: string };\n\nfunction countBy(issues: Issue[]): Record<string, number> {\n  const out: Record<string, number> = {};\n  for (const { label } of issues) {\n    out[label] = (out[label] ?? 0) + 1;\n  }\n  return out;\n}\n\nconsole.log(countBy([\n  { id: 1, label: "bug" },\n  { id: 2, label: "docs" },\n  { id: 3, label: "bug" },\n]));`,
      options: ["{ bug: 2, docs: 1 }", "{ bug: 1, docs: 1 }", "[ 2, 1 ]", "{ 1: 'bug', 2: 'docs', 3: 'bug' }"],
      explanation: "Record<string, number> is an object with string keys and number values. Each label's count goes up by 1.",
    },
    {
      id: "ts-3-7", level: 3, topic: "tooling", type: "concept",
      question: "A library ships only JavaScript, without types. How do you usually get types for it?",
      options: [
        "Install its community types, like @types/library-name",
        "Rename its files to .ts",
        `Set "strict": false`,
        "You can't use JavaScript libraries in TypeScript",
      ],
      explanation: "The DefinitelyTyped project publishes types for many libraries as @types/... packages.",
    },
  ],
};
