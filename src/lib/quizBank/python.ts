// Python skill-check questions. options[0] is always the correct answer (the app shuffles them).
// Every "output" and "read" answer was checked by running the code.

import type { QuizBank } from "../quiz";

export const PYTHON: QuizBank = {
  language: "Python",
  codeLang: "python",
  topics: {
    syntax: "Syntax & types",
    strings: "Strings",
    collections: "Lists & dicts",
    functions: "Functions & scope",
    oop: "Classes & OOP",
    errors: "Errors & exceptions",
    modules: "Files & modules",
    iterators: "Comprehensions & iterators",
  },
  questions: [
    // ---- Level 1: basics ----
    {
      id: "py-1-1", level: 1, topic: "syntax", type: "output",
      question: "What does this print?",
      code: `count = "3"\ntotal = int(count) + 2\nprint(total)`,
      options: ["5", "32", "Error", "None"],
      explanation: `int("3") turns the text into the number 3, so 3 + 2 is 5.`,
    },
    {
      id: "py-1-2", level: 1, topic: "strings", type: "output",
      question: "What does this print?",
      code: `name = "first commit"\nprint(name.title())`,
      options: ["First Commit", "First commit", "FIRST COMMIT", "first commit"],
      explanation: "title() makes the first letter of every word uppercase.",
    },
    {
      id: "py-1-3", level: 1, topic: "collections", type: "output",
      question: "What does this print?",
      code: `tags = ["bug", "docs"]\ntags.append("help wanted")\nprint(len(tags))`,
      options: ["3", "2", "4", "Error"],
      explanation: `append() adds one item to the end, so the list now has 3 items. "help wanted" is one string.`,
    },
    {
      id: "py-1-4", level: 1, topic: "collections", type: "bug",
      question: "This raises a KeyError. What's wrong?",
      code: `def get_title(issue):\n    return issue["title"]\n\nissue = {"id": 12, "Title": "Fix typo"}\nprint(get_title(issue))`,
      options: [
        `The dict key is "Title" but the function asks for "title"`,
        "Dicts can't hold strings",
        "get_title must be called as issue.get_title()",
        "print() can't show a value from a dict",
      ],
      explanation: `Dict keys are case-sensitive: "Title" and "title" are different keys.`,
    },
    {
      id: "py-1-5", level: 1, topic: "functions", type: "output",
      question: "What does this print?",
      code: `def greet(name, greeting="Hello"):\n    return f"{greeting}, {name}!"\n\nprint(greet("Asha"))`,
      options: ["Hello, Asha!", ", Asha!", "Error: missing argument greeting", "greeting, Asha!"],
      explanation: `greeting has a default value, so when you leave it out it is "Hello".`,
    },
    {
      id: "py-1-6", level: 1, topic: "errors", type: "concept",
      question: `A user types "abc" at this prompt. What happens?`,
      code: `age = int(input("Age: "))`,
      options: ["Python raises a ValueError", "age becomes 0", "age becomes None", "Python raises a KeyError"],
      explanation: `int() can't turn "abc" into a number, so it raises ValueError. You'd catch it with try/except.`,
    },
    {
      id: "py-1-7", level: 1, topic: "iterators", type: "output",
      question: "What does this print?",
      code: `nums = [1, 2, 3, 4]\nsquares = [n * n for n in nums if n % 2 == 0]\nprint(squares)`,
      options: ["[4, 16]", "[1, 4, 9, 16]", "[2, 4]", "[1, 9]"],
      explanation: "The comprehension keeps only even numbers (2 and 4) and squares them.",
    },
    {
      id: "py-1-8", level: 1, topic: "modules", type: "concept",
      question: "A project lists its dependencies in requirements.txt. How do you usually install them?",
      options: ["pip install -r requirements.txt", "python requirements.txt", "import requirements", "git install requirements.txt"],
      explanation: "pip install -r reads the file and installs every package listed in it.",
    },
    {
      id: "py-1-9", level: 1, topic: "syntax", type: "fix",
      question: "This gives a SyntaxError. Which change fixes it?",
      code: `def is_open(state):\n    if state = "open":\n        return True\n    return False`,
      options: [
        "Use == instead of = in the if line",
        `Add a semicolon after "open"`,
        `Change return True to return "True"`,
        "Remove the colon after the if",
      ],
      explanation: "= assigns a value; == compares two values. An if needs a comparison.",
    },

    // ---- Level 2: intermediate ----
    {
      id: "py-2-1", level: 2, topic: "collections", type: "output",
      question: "What does this print?",
      code: `defaults = {"retries": 3}\nconfig = defaults\nconfig["retries"] = 5\nprint(defaults["retries"])`,
      options: ["5", "3", "Error", "None"],
      explanation: "config = defaults doesn't copy the dict. Both names point to the same dict, so changing one changes both.",
    },
    {
      id: "py-2-2", level: 2, topic: "functions", type: "bug",
      question: "The second call prints ['bug', 'docs'] instead of ['docs']. What's the bug?",
      code: `def add_label(label, labels=[]):\n    labels.append(label)\n    return labels\n\nprint(add_label("bug"))\nprint(add_label("docs"))`,
      options: [
        "The default list is created once and shared between calls",
        "append() returns None",
        "Lists can't be used as default values",
        "print() adds the old value again",
      ],
      explanation: "Default values are made once, when the function is defined. Use labels=None and create a new list inside.",
    },
    {
      id: "py-2-3", level: 2, topic: "oop", type: "output",
      question: "What does this print?",
      code: `class Counter:\n    def __init__(self):\n        self.count = 0\n\n    def add(self, n=1):\n        self.count += n\n        return self\n\nc = Counter()\nc.add().add(5)\nprint(c.count)`,
      options: ["6", "5", "1", "Error"],
      explanation: "add() returns the same object, so the calls chain: 0 + 1 + 5 = 6.",
    },
    {
      id: "py-2-4", level: 2, topic: "errors", type: "output",
      question: "What does this print?",
      code: `def parse_port(value):\n    try:\n        return int(value)\n    except ValueError:\n        return 8080\n    finally:\n        print("checked", end=" ")\n\nprint(parse_port("abc"))`,
      options: ["checked 8080", "8080 checked", "8080", "Error: ValueError"],
      explanation: "The except block returns 8080, but finally always runs first, so \"checked\" is printed before the result.",
    },
    {
      id: "py-2-5", level: 2, topic: "strings", type: "read",
      question: "What does this print?",
      code: `def slugify(title):\n    words = title.lower().split()\n    return "-".join(w.strip("!?.,") for w in words)\n\nprint(slugify("Fix the Login Bug!"))`,
      options: ["fix-the-login-bug", "Fix-the-Login-Bug!", "fix-the-login-bug!", "fixtheloginbug"],
      explanation: "It lowercases, splits into words, removes punctuation from each word and joins them with dashes.",
    },
    {
      id: "py-2-6", level: 2, topic: "iterators", type: "concept",
      question: "Which version uses much less memory on a 10-million-line log file, and why?",
      code: `# A\nlines = open("log.txt").readlines()\nerrors = len([l for l in lines if "ERROR" in l])\n\n# B\nwith open("log.txt") as f:\n    errors = sum(1 for l in f if "ERROR" in l)`,
      options: [
        "B: it reads one line at a time with a generator",
        "A: list comprehensions are always lighter",
        "Both use the same memory",
        "A: readlines() compresses the file",
      ],
      explanation: "A loads every line into a list first. B's generator handles one line at a time.",
    },
    {
      id: "py-2-7", level: 2, topic: "modules", type: "fix",
      question: "app.py fails with NameError: name 'shorten' is not defined. Which change fixes it?",
      code: `# utils/strings.py\ndef shorten(text, n=20):\n    return text[:n]\n\n# app.py\nimport utils.strings\nprint(shorten("A very long issue title here"))`,
      options: [
        "Use: from utils.strings import shorten",
        "Use: import shorten",
        "Rename strings.py to shorten.py",
        "Move the print above the import",
      ],
      explanation: "import utils.strings only gives you utils.strings.shorten. from ... import shorten brings the name itself in.",
    },
    {
      id: "py-2-8", level: 2, topic: "collections", type: "concept",
      question: "You need to look up users by their GitHub username thousands of times. Which structure fits best?",
      options: ["A dict with the username as the key", "A list of usernames, searched with a loop", "A tuple of tuples", "One long string with all the names"],
      explanation: "A dict finds a key almost instantly. A list has to be checked item by item.",
    },

    // ---- Level 3: advanced ----
    {
      id: "py-3-1", level: 3, topic: "functions", type: "output",
      question: "What does this print?",
      code: `handlers = []\nfor name in ["save", "load"]:\n    handlers.append(lambda: name)\n\nprint([h() for h in handlers])`,
      options: ["['load', 'load']", "['save', 'load']", "['save', 'save']", "Error"],
      explanation: "Each lambda looks up name when it is called, after the loop ended, when name is \"load\".",
    },
    {
      id: "py-3-2", level: 3, topic: "oop", type: "read",
      question: "What does this print?",
      code: `class Repo:\n    stars_needed = 5\n\n    def __init__(self, name, stars):\n        self.name = name\n        self.stars = stars\n\n    @property\n    def is_trusted(self):\n        return self.stars >= self.stars_needed\n\nRepo.stars_needed = 100\nr = Repo("tiny-lib", 50)\nprint(r.is_trusted)`,
      options: ["False", "True", "Error: is_trusted is not callable", "None"],
      explanation: "stars_needed is a class attribute, changed to 100 for every Repo. 50 >= 100 is False. A property is read without ().",
    },
    {
      id: "py-3-3", level: 3, topic: "iterators", type: "output",
      question: "What does this print?",
      code: `def ids():\n    yield 1\n    yield 2\n\ngen = ids()\nprint(list(gen), list(gen))`,
      options: ["[1, 2] []", "[1, 2] [1, 2]", "[] []", "Error"],
      explanation: "A generator can be used only once. The first list() uses it up, so the second one gets nothing.",
    },
    {
      id: "py-3-4", level: 3, topic: "errors", type: "bug",
      question: "A maintainer says this hides real problems. What is the issue?",
      code: `import json\n\ndef load_config(path):\n    try:\n        with open(path) as f:\n            return json.load(f)\n    except Exception:\n        return {}`,
      options: [
        "It catches every error, so a wrong path or broken JSON silently becomes {}",
        "with open() never closes the file",
        "json.load can't read files",
        "It should return None instead of {}",
      ],
      explanation: "Catching Exception swallows every mistake. Catch only what you expect (like FileNotFoundError) so real bugs still show up.",
    },
    {
      id: "py-3-5", level: 3, topic: "collections", type: "read",
      question: "What does this print?",
      code: `from collections import Counter\n\ndef top_labels(issues, n=2):\n    counts = Counter()\n    for issue in issues:\n        counts.update(issue["labels"])\n    return [label for label, _ in counts.most_common(n)]\n\nissues = [\n    {"labels": ["bug", "ui"]},\n    {"labels": ["bug"]},\n    {"labels": ["docs", "ui", "bug"]},\n]\nprint(top_labels(issues))`,
      options: ["['bug', 'ui']", "['bug', 'ui', 'docs']", "['ui', 'bug']", "[3, 2]"],
      explanation: "It counts labels (bug 3, ui 2, docs 1) and returns the 2 most common names.",
    },
    {
      id: "py-3-6", level: 3, topic: "functions", type: "output",
      question: "What does this print?",
      code: `issues = [("Fix docs", 3), ("Add tests", 1), ("Refactor", 3)]\nissues.sort(key=lambda i: (-i[1], i[0]))\nprint([title for title, _ in issues])`,
      options: ["['Fix docs', 'Refactor', 'Add tests']", "['Add tests', 'Fix docs', 'Refactor']", "['Refactor', 'Fix docs', 'Add tests']", "['Fix docs', 'Add tests', 'Refactor']"],
      explanation: "The key sorts by priority, highest first (the minus sign), then by title A to Z when priorities tie.",
    },
    {
      id: "py-3-7", level: 3, topic: "modules", type: "concept",
      question: "Your code is in src/mypkg/ and the tests do from mypkg import parser. Running pytest gives ModuleNotFoundError: mypkg. What's the usual fix in open-source projects?",
      options: [
        "Install the project in editable mode: pip install -e .",
        "Delete __init__.py",
        "Rename the folder to tests",
        "Add mypkg to .gitignore",
      ],
      explanation: "pip install -e . installs your package from the source folder, so imports work and your edits apply at once.",
    },
  ],
};
