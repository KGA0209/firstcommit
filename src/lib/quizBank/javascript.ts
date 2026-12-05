// JavaScript skill-check questions. options[0] is always the correct answer (the app shuffles them).
// Every "output" and "read" answer was checked by running the code in Node.

import type { QuizBank } from "../quiz";

export const JAVASCRIPT: QuizBank = {
  language: "JavaScript",
  codeLang: "javascript",
  topics: {
    types: "Types & coercion",
    collections: "Arrays & objects",
    functions: "Functions & closures",
    async: "Async & promises",
    dom: "DOM & events",
    modules: "Modules & npm",
    errors: "Errors & debugging",
  },
  questions: [
    // ---- Level 1: basics ----
    {
      id: "js-1-1", level: 1, topic: "types", type: "output",
      question: "What gets logged?",
      code: `console.log("5" + 3, "5" - 3);`,
      options: ["53 2", "8 2", "53 53", "8 8"],
      explanation: `+ with a string joins text ("53"). - only works on numbers, so "5" becomes 5 and 5 - 3 is 2.`,
    },
    {
      id: "js-1-2", level: 1, topic: "collections", type: "output",
      question: "What gets logged?",
      code: `const labels = ["bug", "docs", "ui"];\nconsole.log(labels.includes("docs"), labels.indexOf("ui"));`,
      options: ["true 2", "true 3", "false 2", "docs 2"],
      explanation: "includes() says whether the item is there. indexOf() gives its position, counting from 0.",
    },
    {
      id: "js-1-3", level: 1, topic: "functions", type: "output",
      question: "What gets logged?",
      code: "function fullName(user) {\n  return `${user.first} ${user.last}`;\n}\nconsole.log(fullName({ first: \"Asha\", last: \"Rao\" }));",
      options: ["Asha Rao", "${user.first} ${user.last}", "undefined undefined", "AshaRao"],
      explanation: "A template string (backticks) puts the values inside ${...} into the text.",
    },
    {
      id: "js-1-4", level: 1, topic: "errors", type: "bug",
      question: `This throws "TypeError: Assignment to constant variable". What's wrong?`,
      code: `const count = 0;\ncount = count + 1;`,
      options: [
        "count is a const, so it can't be given a new value; use let",
        "You can't add 1 to 0",
        "count must be declared with var to hold a number",
        "The semicolons are missing",
      ],
      explanation: "const means the variable can't be reassigned. Use let for values that change.",
    },
    {
      id: "js-1-5", level: 1, topic: "collections", type: "output",
      question: "What gets logged?",
      code: `const issue = { id: 7, title: "Fix footer" };\nconst copy = { ...issue, title: "Fix header" };\nconsole.log(issue.title, copy.id);`,
      options: ["Fix footer 7", "Fix header 7", "Fix footer undefined", "Fix header undefined"],
      explanation: "The spread ... copies issue into a new object, then title is replaced only in the copy.",
    },
    {
      id: "js-1-6", level: 1, topic: "dom", type: "concept",
      question: `Which line runs onSave when this button is clicked?`,
      code: `<button id="save">Save</button>`,
      options: [
        `document.getElementById("save").addEventListener("click", onSave);`,
        `document.getElementById("save").addEventListener("click", onSave());`,
        `document.getElementById("save").click = onSave;`,
        `onSave.addEventListener("click", "save");`,
      ],
      explanation: "addEventListener takes the function itself. onSave() would call it right away instead of on click.",
    },
    {
      id: "js-1-7", level: 1, topic: "types", type: "output",
      question: "What gets logged?",
      code: `console.log(0 == "0", 0 === "0");`,
      options: ["true false", "true true", "false false", "false true"],
      explanation: "== converts types before comparing. === also checks the type (number vs string), so it's false. Prefer ===.",
    },
    {
      id: "js-1-8", level: 1, topic: "modules", type: "concept",
      question: `A project's package.json has "scripts": { "test": "vitest" }. How do you run the tests?`,
      options: ["npm test", "node package.json", "npm install test", "vitest.json"],
      explanation: `npm test runs the "test" script from package.json (here: vitest).`,
    },
    {
      id: "js-1-9", level: 1, topic: "functions", type: "fix",
      question: "total is undefined instead of 35. Which change fixes it?",
      code: `const prices = [5, 10, 20];\nconst total = prices.reduce((sum, p) => { sum + p }, 0);\nconsole.log(total);`,
      options: [
        "Remove the braces: (sum, p) => sum + p",
        "Change the 0 to 1",
        "Use prices.map instead of reduce",
        "Put return before console.log",
      ],
      explanation: "With { } an arrow function needs an explicit return. Without braces it returns the expression.",
    },

    // ---- Level 2: intermediate ----
    {
      id: "js-2-1", level: 2, topic: "functions", type: "output",
      question: "What gets logged?",
      code: `function makeCounter() {\n  let count = 0;\n  return () => ++count;\n}\nconst next = makeCounter();\nnext();\nnext();\nconsole.log(next());`,
      options: ["3", "1", "0", "undefined"],
      explanation: "The returned function keeps access to count (a closure), so each call adds 1: 1, 2, then 3.",
    },
    {
      id: "js-2-2", level: 2, topic: "async", type: "output",
      question: "In what order are the letters logged?",
      code: `console.log("A");\nsetTimeout(() => console.log("B"), 0);\nPromise.resolve().then(() => console.log("C"));\nconsole.log("D");`,
      options: ["A D C B", "A B C D", "A D B C", "A C D B"],
      explanation: "Normal code runs first (A, D). Then promise callbacks (C) run before timers (B), even a 0 ms timer.",
    },
    {
      id: "js-2-3", level: 2, topic: "collections", type: "output",
      question: "What gets logged?",
      code: `const ids = [10, 9, 1, 100];\nconsole.log(ids.sort());`,
      options: ["[1, 10, 100, 9]", "[1, 9, 10, 100]", "[100, 10, 9, 1]", "[10, 9, 1, 100]"],
      explanation: "sort() without a compare function sorts as text. For numbers use ids.sort((a, b) => a - b).",
    },
    {
      id: "js-2-4", level: 2, topic: "async", type: "bug",
      question: `This fails with "res.json is not a function". What's the bug?`,
      code: "async function getStars(repo) {\n  const res = fetch(`https://api.github.com/repos/${repo}`);\n  const data = await res.json();\n  return data.stargazers_count;\n}",
      options: [
        "fetch() returns a Promise, so it needs await before you can call res.json()",
        "The URL must use http instead of https",
        "stargazers_count should be stars",
        "async functions can't use template strings",
      ],
      explanation: "Without await, res is a Promise, which has no json() method. Write const res = await fetch(...).",
    },
    {
      id: "js-2-5", level: 2, topic: "dom", type: "read",
      question: "What does renderList return?",
      code: `function renderList(items) {\n  const ul = document.createElement("ul");\n  for (const item of items) {\n    const li = document.createElement("li");\n    li.textContent = item.title;\n    if (item.done) li.classList.add("done");\n    ul.appendChild(li);\n  }\n  return ul;\n}\n\nrenderList([{ title: "Fork", done: true }, { title: "Clone", done: false }]);`,
      options: [
        `A <ul> element with 2 <li> items; only "Fork" has the class done`,
        "A string of HTML",
        "A <ul> that is already shown on the page",
        "An array of 2 <li> elements",
      ],
      explanation: "It builds a real <ul> element in memory. It isn't on the page until someone appends it.",
    },
    {
      id: "js-2-6", level: 2, topic: "errors", type: "fix",
      question: `On a first visit nothing is saved yet, and this crashes with "Cannot read properties of null". Which change fixes it?`,
      code: `const settings = JSON.parse(localStorage.getItem("settings"));\nconsole.log(settings.theme);`,
      options: [
        `const settings = JSON.parse(localStorage.getItem("settings")) ?? {};`,
        "Wrap console.log in setTimeout",
        "Use localStorage.settings.theme",
        "Change JSON.parse to JSON.stringify",
      ],
      explanation: "getItem returns null when nothing is saved, and JSON.parse(null) is null. ?? {} gives an empty object instead.",
    },
    {
      id: "js-2-7", level: 2, topic: "modules", type: "bug",
      question: "app.js says formatDate is not exported. Why?",
      code: `// utils.js\nexport default function formatDate(d) {\n  return d.toISOString().slice(0, 10);\n}\n\n// app.js\nimport { formatDate } from "./utils.js";`,
      options: [
        `It's a default export, so import it without braces: import formatDate from "./utils.js"`,
        "The file must be called utils.ts",
        "export default only works in Node",
        "Functions can't be exported",
      ],
      explanation: "Braces import named exports. A default export is imported without braces.",
    },
    {
      id: "js-2-8", level: 2, topic: "types", type: "concept",
      question: "Which check is true only for a real array?",
      options: ["Array.isArray(value)", `typeof value === "array"`, "value instanceof Object", "value.length > 0"],
      explanation: `typeof gives "object" for arrays, and strings also have length. Array.isArray is the reliable check.`,
    },

    // ---- Level 3: advanced ----
    {
      id: "js-3-1", level: 3, topic: "functions", type: "output",
      question: "What gets logged?",
      code: `const repo = {\n  name: "firstcommit",\n  getName() {\n    return this.name;\n  },\n};\nconst getName = repo.getName;\nconsole.log(repo.getName(), getName.call({ name: "fork" }));`,
      options: ["firstcommit fork", "firstcommit firstcommit", "firstcommit undefined", "fork fork"],
      explanation: "this is decided by how a function is called: repo.getName() uses repo, and .call() sets this to the object you pass.",
    },
    {
      id: "js-3-2", level: 3, topic: "async", type: "output",
      question: "What gets logged?",
      code: `async function main() {\n  const results = await Promise.allSettled([\n    Promise.resolve(1),\n    Promise.reject(new Error("rate limited")),\n    Promise.resolve(3),\n  ]);\n  console.log(results.map((r) => r.status).join(","));\n}\nmain();`,
      options: ["fulfilled,rejected,fulfilled", "1,error,3", "Error: rate limited", "fulfilled,fulfilled,fulfilled"],
      explanation: "allSettled waits for every promise and never throws. Each result says whether it was fulfilled or rejected.",
    },
    {
      id: "js-3-3", level: 3, topic: "collections", type: "read",
      question: "What gets logged?",
      code: `function groupBy(items, key) {\n  return items.reduce((acc, item) => {\n    const k = item[key];\n    (acc[k] ??= []).push(item.id);\n    return acc;\n  }, {});\n}\n\nconsole.log(groupBy([\n  { id: 1, lang: "js" },\n  { id: 2, lang: "py" },\n  { id: 3, lang: "js" },\n], "lang"));`,
      options: ["{ js: [ 1, 3 ], py: [ 2 ] }", "{ js: 2, py: 1 }", "[ [ 1, 3 ], [ 2 ] ]", `{ 1: "js", 2: "py", 3: "js" }`],
      explanation: "For each item it makes a list under its lang (??= creates it the first time) and adds the id.",
    },
    {
      id: "js-3-4", level: 3, topic: "async", type: "bug",
      question: `"All saved!" is logged before the saves finish. What's the bug?`,
      code: `async function saveAll(issues) {\n  issues.forEach(async (issue) => {\n    await save(issue);\n  });\n  console.log("All saved!");\n}`,
      options: [
        "forEach doesn't wait for async callbacks; use for...of with await, or await Promise.all(...)",
        "save() must not be async",
        "console.log runs in the background",
        "forEach skips the last item",
      ],
      explanation: "forEach ignores the promises its callback returns, so the function moves on at once.",
    },
    {
      id: "js-3-5", level: 3, topic: "types", type: "output",
      question: "What gets logged?",
      code: `const total = 0.1 + 0.2;\nconsole.log(total === 0.3, total.toFixed(2));`,
      options: ["false 0.30", "true 0.30", "false 0.3", "true 0.3"],
      explanation: "Decimal numbers are stored in binary, so 0.1 + 0.2 is 0.30000000000000004. toFixed(2) gives the text \"0.30\".",
    },
    {
      id: "js-3-6", level: 3, topic: "dom", type: "concept",
      question: "A list has 500 rows, and rows are added and removed all the time. What's the best way to handle clicks on rows?",
      options: [
        `One click listener on the list that checks event.target.closest("li")`,
        "Add a listener to every row each time the list changes",
        "Use setInterval to check which row is under the mouse",
        "Put an onclick string in the HTML of each row",
      ],
      explanation: "Event delegation: clicks bubble up to the list, so one listener handles every row, even new ones.",
    },
    {
      id: "js-3-7", level: 3, topic: "modules", type: "concept",
      question: `package.json lists "react": "^18.2.0". Which versions can npm install?`,
      options: [
        "Any 18.x.x version that is 18.2.0 or newer",
        "Exactly 18.2.0 and nothing else",
        "Any newer version, including 19.0.0",
        "Only versions older than 18.2.0",
      ],
      explanation: "The caret ^ allows minor and patch updates within the same major version (18).",
    },
  ],
};
