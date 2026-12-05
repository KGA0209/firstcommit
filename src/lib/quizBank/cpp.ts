// C++ skill-check questions. options[0] is always the correct answer (the app shuffles them).
// Snippets leave out #include lines and sometimes main(). Every "output"/"read"
// answer was checked by compiling with clang++ -std=c++20 and running it.

import type { QuizBank } from "../quiz";

export const CPP: QuizBank = {
  language: "C++",
  codeLang: "cpp",
  topics: {
    syntax: "Syntax & types",
    strings: "Strings",
    stl: "STL containers",
    functions: "Functions",
    pointers: "Pointers & references",
    memory: "Memory & lifetime",
    classes: "Classes",
  },
  questions: [
    // ---- Level 1: basics ----
    {
      id: "cpp-1-1", level: 1, topic: "syntax", type: "output",
      question: "What does this print?",
      code: `int done = 7, total = 2;\nstd::cout << done / total << " " << done % total;`,
      options: ["3 1", "3.5 1", "3 0", "4 1"],
      explanation: "Integer division drops the fraction (7 / 2 = 3), and % gives the remainder (1).",
    },
    {
      id: "cpp-1-2", level: 1, topic: "strings", type: "output",
      question: "What does this print?",
      code: `std::string repo = "first";\nrepo += "commit";\nstd::cout << repo.size() << " " << repo;`,
      options: ["11 firstcommit", "2 firstcommit", "11 first commit", "5 firstcommit"],
      explanation: "+= appends text. \"firstcommit\" has 11 characters.",
    },
    {
      id: "cpp-1-3", level: 1, topic: "stl", type: "output",
      question: "What does this print?",
      code: `std::vector<int> stars = {5, 12, 3};\nstars.push_back(8);\nstd::cout << stars.size() << " " << stars.back();`,
      options: ["4 8", "3 3", "4 5", "8 4"],
      explanation: "push_back adds 8 at the end, so there are 4 items and back() is the last one.",
    },
    {
      id: "cpp-1-4", level: 1, topic: "functions", type: "output",
      question: "What does this print?",
      code: `void addOne(int n) {\n    n = n + 1;\n}\n\nint main() {\n    int count = 5;\n    addOne(count);\n    std::cout << count;\n}`,
      options: ["5", "6", "0", "It doesn't compile"],
      explanation: "The function gets a copy of count, so changing n doesn't change count.",
    },
    {
      id: "cpp-1-5", level: 1, topic: "functions", type: "fix",
      question: "You want addOne(count) to really change count. Which change does that?",
      code: `void addOne(int n) {\n    n = n + 1;\n}`,
      options: [
        "Take a reference: void addOne(int& n)",
        "Take a const: void addOne(const int n)",
        "Call it as addOne(count + 1)",
        "Rename n to count",
      ],
      explanation: "int& n is another name for the caller's variable, so changes go back to count.",
    },
    {
      id: "cpp-1-6", level: 1, topic: "syntax", type: "bug",
      question: `This always prints "Too many retries". Why?`,
      code: `int retries = 0;\nif (retries = 3) {\n    std::cout << "Too many retries";\n}`,
      options: [
        "= assigns 3 (which counts as true); the comparison should be ==",
        "retries must be unsigned",
        "std::cout needs std::endl",
        "if can't compare ints",
      ],
      explanation: "retries = 3 stores 3 and gives 3, which is true. Compilers warn about this, so read the warnings.",
    },
    {
      id: "cpp-1-7", level: 1, topic: "pointers", type: "output",
      question: "What does this print?",
      code: `int stars = 10;\nint* p = &stars;\n*p = 25;\nstd::cout << stars;`,
      options: ["25", "10", "The address of stars", "It doesn't compile"],
      explanation: "p holds the address of stars, so *p = 25 writes into stars itself.",
    },
    {
      id: "cpp-1-8", level: 1, topic: "stl", type: "concept",
      question: "You need to look up a user's score by name, quickly. Which container fits?",
      options: ["std::unordered_map<std::string, int>", "std::vector<int>", "std::string", "std::array<int, 10>"],
      explanation: "A hash map finds a value by its key almost instantly.",
    },
    {
      id: "cpp-1-9", level: 1, topic: "strings", type: "bug",
      question: `The user types "Asha Rao", but this prints only "Hello, Asha". Why?`,
      code: `std::string name;\nstd::cin >> name;\nstd::cout << "Hello, " << name;`,
      options: [
        ">> stops reading at a space; use std::getline(std::cin, name)",
        "std::string can hold only 4 letters",
        "std::cout cuts long strings",
        "std::cin needs a buffer size",
      ],
      explanation: ">> reads one word. std::getline reads the whole line.",
    },

    // ---- Level 2: intermediate ----
    {
      id: "cpp-2-1", level: 2, topic: "pointers", type: "output",
      question: "What does this print?",
      code: `std::vector<int> a = {1, 2, 3};\nstd::vector<int>& b = a;\nstd::vector<int> c = a;\nb.push_back(4);\nstd::cout << a.size() << " " << c.size();`,
      options: ["4 3", "4 4", "3 3", "3 4"],
      explanation: "b is a reference (another name for a), but c is a copy made before the push_back.",
    },
    {
      id: "cpp-2-2", level: 2, topic: "classes", type: "output",
      question: "What does this print?",
      code: `class Counter {\npublic:\n    Counter() { ++created; }\n    static int created;\n};\nint Counter::created = 0;\n\nint main() {\n    Counter a, b;\n    { Counter c; }\n    std::cout << Counter::created;\n}`,
      options: ["3", "2", "1", "0"],
      explanation: "The constructor runs for a, b and c. created is static, shared by all of them; it counts creations, not live objects.",
    },
    {
      id: "cpp-2-3", level: 2, topic: "stl", type: "bug",
      question: "This removes negative ids but sometimes crashes. What's the bug?",
      code: `for (auto it = ids.begin(); it != ids.end(); ++it) {\n    if (*it < 0) ids.erase(it);\n}`,
      options: [
        "erase() makes it invalid; use it = ids.erase(it) (and skip ++it then), or std::erase_if",
        "Vectors can't store negative numbers",
        "begin() must be cbegin()",
        "++it should be it++",
      ],
      explanation: "After erase, the old iterator points to freed space. erase returns the next valid iterator.",
    },
    {
      id: "cpp-2-4", level: 2, topic: "memory", type: "concept",
      question: "Which line is the modern C++ way to own a heap object that is deleted automatically?",
      options: [
        "auto conn = std::make_unique<Connection>();",
        "Connection* conn = new Connection();",
        "Connection* conn = (Connection*)malloc(sizeof(Connection));",
        "auto conn = std::vector<Connection*>();",
      ],
      explanation: "A unique_ptr deletes the object when it goes out of scope, so you can't forget delete.",
    },
    {
      id: "cpp-2-5", level: 2, topic: "functions", type: "read",
      question: "What does countLongWords({\"fix\", \"the\", \"login\", \"button\"}, 4) return?",
      code: `int countLongWords(const std::vector<std::string>& words, size_t minLen) {\n    int count = 0;\n    for (const auto& w : words) {\n        if (w.size() >= minLen) ++count;\n    }\n    return count;\n}`,
      options: ["2", "4", "3", "1"],
      explanation: "Only \"login\" (5) and \"button\" (6) have 4 or more letters.",
    },
    {
      id: "cpp-2-6", level: 2, topic: "strings", type: "output",
      question: "What does this print?",
      code: `std::string ref = "refs/heads/fix-issue-12";\nauto pos = ref.rfind('/');\nstd::cout << ref.substr(pos + 1);`,
      options: ["fix-issue-12", "heads/fix-issue-12", "/fix-issue-12", "refs"],
      explanation: "rfind finds the last '/', and substr(pos + 1) takes everything after it.",
    },
    {
      id: "cpp-2-7", level: 2, topic: "classes", type: "fix",
      question: "print(Square{}) prints 0, not 4. Which change fixes it?",
      code: `struct Shape {\n    double area() const { return 0; }\n};\n\nstruct Square : Shape {\n    double side = 2;\n    double area() const { return side * side; }\n};\n\nvoid print(const Shape& s) { std::cout << s.area(); }`,
      options: [
        "Make area() virtual in Shape",
        "Pass the Shape by value",
        "Rename area to getArea",
        "Make side const",
      ],
      explanation: "Without virtual, the call is decided by the reference type (Shape). virtual calls the real object's version.",
    },
    {
      id: "cpp-2-8", level: 2, topic: "stl", type: "output",
      question: "What does this print?",
      code: `std::map<std::string, int> labels = {{"ui", 2}, {"bug", 5}, {"docs", 1}};\nfor (const auto& [name, n] : labels) std::cout << name << " ";`,
      options: ["bug docs ui", "ui bug docs", "docs ui bug", "bug ui docs"],
      explanation: "std::map keeps its keys sorted, so you get them A to Z.",
    },

    // ---- Level 3: advanced ----
    {
      id: "cpp-3-1", level: 3, topic: "memory", type: "bug",
      question: "Why is this function dangerous?",
      code: `const std::string& defaultBranch() {\n    std::string name = "main";\n    return name;\n}`,
      options: [
        "It returns a reference to a local variable that is destroyed when the function ends",
        "std::string can't be returned from a function",
        "const makes it slow",
        "\"main\" is a reserved word",
      ],
      explanation: "The caller gets a reference to memory that's already gone. Return std::string by value.",
    },
    {
      id: "cpp-3-2", level: 3, topic: "memory", type: "output",
      question: "What does this print?",
      code: `auto a = std::make_unique<int>(42);\nauto b = std::move(a);\nstd::cout << (a == nullptr) << " " << *b;`,
      options: ["1 42", "0 42", "1 0", "It doesn't compile"],
      explanation: "Moving a unique_ptr hands ownership to b and leaves a empty (nullptr). true prints as 1.",
    },
    {
      id: "cpp-3-3", level: 3, topic: "classes", type: "concept",
      question: "A class opens a file in its constructor and closes it in its destructor (RAII). What does that give you?",
      options: [
        "The file is closed automatically when the object goes out of scope, even if an exception is thrown",
        "The file opens faster",
        "You never need #include <fstream>",
        "The object can be used from any thread",
      ],
      explanation: "Destructors always run when an object's scope ends, so cleanup can't be forgotten.",
    },
    {
      id: "cpp-3-4", level: 3, topic: "stl", type: "read",
      question: "What does this print?",
      code: `std::vector<int> v = {3, 1, 3, 2, 1};\nstd::sort(v.begin(), v.end());\nv.erase(std::unique(v.begin(), v.end()), v.end());\nfor (int x : v) std::cout << x << " ";`,
      options: ["1 2 3", "3 1 2", "1 1 2 3 3", "3 2 1"],
      explanation: "sort puts equal values next to each other, unique moves the duplicates to the end, and erase removes them.",
    },
    {
      id: "cpp-3-5", level: 3, topic: "functions", type: "output",
      question: "What does this print?",
      code: `void report(int n) { std::cout << "int "; }\nvoid report(double d) { std::cout << "double "; }\nvoid report(const std::string& s) { std::cout << "string "; }\n\nint main() {\n    report(3);\n    report(3.0);\n    report(std::string("3"));\n}`,
      options: ["int double string", "int int string", "double double string", "It doesn't compile"],
      explanation: "The compiler picks the overload that matches the argument's type exactly: 3 is int, 3.0 is double.",
    },
    {
      id: "cpp-3-6", level: 3, topic: "pointers", type: "concept",
      question: "Why does this function take const std::vector<Issue>& instead of std::vector<Issue>?",
      code: `void scan(const std::vector<Issue>& issues);`,
      options: [
        "No copy is made, and the function promises not to change the vector",
        "It makes the vector thread-safe",
        "It lets the function resize the vector",
        "Vectors must always be passed this way or it won't compile",
      ],
      explanation: "Passing by value would copy every Issue. A const reference is cheap and read-only.",
    },
    {
      id: "cpp-3-7", level: 3, topic: "strings", type: "output",
      question: "What does this print?",
      code: `std::string label = "good first issue";\nint words = 1;\nfor (char c : label) {\n    if (c == ' ') ++words;\n}\nstd::cout << words << " " << (char)std::toupper(label[0]);`,
      options: ["3 G", "2 G", "3 g", "3 71"],
      explanation: "Two spaces means three words. toupper returns an int, and the (char) cast prints it as a letter.",
    },
  ],
};
