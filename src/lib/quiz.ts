// Static skill-check question bank. No AI here, so it always works.
// Each question shows a small piece of code and asks what it does.
// `answer` is the index of the correct option.

export interface QuizQuestion {
  question: string;
  code: string;
  options: string[];
  answer: number;
}

export const QUIZ_BANK: Record<string, QuizQuestion[]> = {
  Python: [
    {
      question: "What does this print?",
      code: `a = [1, 2]\nb = a\nb.append(3)\nprint(a)`,
      options: ["[1, 2]", "[1, 2, 3]", "[3]", "Error"],
      answer: 1,
    },
    {
      question: "What does this print?",
      code: `x = "5"\ny = 2\nprint(x * y)`,
      options: ["10", "55", "Error", "5 2"],
      answer: 1,
    },
    {
      question: "What does this print?",
      code: `def add(a, b=10):\n    return a + b\n\nprint(add(5))`,
      options: ["5", "15", "Error: missing argument", "None"],
      answer: 1,
    },
    {
      question: "What does this print?",
      code: `nums = [1, 2, 3, 4, 5]\nprint(nums[1:3])`,
      options: ["[1, 2, 3]", "[2, 3]", "[2, 3, 4]", "[1, 2]"],
      answer: 1,
    },
    {
      question: "What does this print?",
      code: `d = {"a": 1, "b": 2}\nd["a"] = 5\nprint(sum(d.values()))`,
      options: ["3", "6", "7", "Error"],
      answer: 2,
    },
  ],
  JavaScript: [
    {
      question: "What gets logged?",
      code: `const arr = [1, 2, 3];\nconst doubled = arr.map(n => n * 2);\nconsole.log(doubled);`,
      options: ["[1, 2, 3]", "[2, 4, 6]", "6", "undefined"],
      answer: 1,
    },
    {
      question: "What gets logged?",
      code: `console.log("5" + 3);`,
      options: ["8", "53", "NaN", "Error"],
      answer: 1,
    },
    {
      question: "What gets logged?",
      code: `let count = 0;\nfor (let i = 0; i < 3; i++) {\n  count += i;\n}\nconsole.log(count);`,
      options: ["3", "6", "2", "0"],
      answer: 0,
    },
    {
      question: "What gets logged?",
      code: `const user = { name: "Asha", age: 19 };\nconst { name } = user;\nconsole.log(name);`,
      options: ["Asha", "undefined", '{ name: "Asha" }', "Error"],
      answer: 0,
    },
    {
      question: "What gets logged?",
      code: `const nums = [5, 12, 8, 1];\nconsole.log(nums.filter(n => n > 6).length);`,
      options: ["1", "2", "3", "4"],
      answer: 1,
    },
  ],
  TypeScript: [
    {
      question: "What gets logged?",
      code: "function greet(name: string, greeting = \"Hi\") {\n  return `${greeting}, ${name}!`;\n}\nconsole.log(greet(\"Ravi\"));",
      options: ["Hi, Ravi!", "undefined, Ravi!", "Ravi", "Type error"],
      answer: 0,
    },
    {
      question: "What gets logged?",
      code: `let id: number | string = 42;\nid = "abc";\nconsole.log(typeof id);`,
      options: ["number", "string", "number | string", "Type error"],
      answer: 1,
    },
    {
      question: "Which line gives a type error?",
      code: `interface User { name: string; age?: number }\n\nconst a: User = { name: "Mia" };          // A\nconst b: User = { name: "Leo", age: 20 }; // B\nconst c: User = { age: 21 };              // C`,
      options: ["A", "B", "C", "None of them"],
      answer: 2,
    },
    {
      question: "What gets logged?",
      code: `const scores: number[] = [3, 7, 10];\nconst total = scores.reduce((sum, s) => sum + s, 0);\nconsole.log(total);`,
      options: ["0", "10", "20", "[3, 7, 10]"],
      answer: 2,
    },
    {
      question: "What gets logged?",
      code: `type Status = "open" | "closed";\n\nfunction label(s: Status) {\n  return s === "open" ? "Free to take" : "Done";\n}\nconsole.log(label("closed"));`,
      options: ["Free to take", "Done", "closed", "Type error"],
      answer: 1,
    },
  ],
  Java: [
    {
      question: "What does this print?",
      code: `int x = 7 / 2;\nSystem.out.println(x);`,
      options: ["3", "3.5", "4", "Error"],
      answer: 0,
    },
    {
      question: "What does this print?",
      code: `String s = "code";\nSystem.out.println(s.toUpperCase() + s.length());`,
      options: ["CODE4", "code4", "CODE 4", "Error"],
      answer: 0,
    },
    {
      question: "What does this print?",
      code: `int[] nums = {4, 8, 15};\nint sum = 0;\nfor (int n : nums) {\n    sum += n;\n}\nSystem.out.println(sum);`,
      options: ["15", "23", "27", "3"],
      answer: 2,
    },
    {
      question: "What does this print?",
      code: `String a = "hi";\nString b = a;\na = a + "!";\nSystem.out.println(b);`,
      options: ["hi", "hi!", "null", "Error"],
      answer: 0,
    },
    {
      question: "What does this print?",
      code: `ArrayList<Integer> list = new ArrayList<>();\nlist.add(10);\nlist.add(20);\nlist.add(0, 5);\nSystem.out.println(list);`,
      options: ["[10, 20, 5]", "[5, 10, 20]", "[0, 10, 20]", "[10, 5, 20]"],
      answer: 1,
    },
  ],
  "C++": [
    {
      question: "What does this print?",
      code: `int a = 10;\nint b = 3;\ncout << a % b << endl;`,
      options: ["3", "1", "3.33", "0"],
      answer: 1,
    },
    {
      question: "What does this print?",
      code: `void change(int x) {\n    x = 100;\n}\n\nint main() {\n    int n = 5;\n    change(n);\n    cout << n;\n}`,
      options: ["5", "100", "0", "Compile error"],
      answer: 0,
    },
    {
      question: "What does this print?",
      code: `vector<int> v = {1, 2, 3};\nv.push_back(4);\ncout << v.size() << " " << v.back();`,
      options: ["3 3", "4 1", "4 4", "3 4"],
      answer: 2,
    },
    {
      question: "What does this print?",
      code: `int x = 5;\nint &r = x;\nr = 9;\ncout << x;`,
      options: ["5", "9", "14", "Compile error"],
      answer: 1,
    },
    {
      question: "What does this print?",
      code: `string s = "open";\ns += "source";\ncout << s.length();`,
      options: ["4", "6", "10", "11"],
      answer: 2,
    },
  ],
  Go: [
    {
      question: "What does this print?",
      code: `nums := []int{1, 2, 3}\nnums = append(nums, 4)\nfmt.Println(len(nums))`,
      options: ["3", "4", "5", "Compile error"],
      answer: 1,
    },
    {
      question: "What does this print?",
      code: `func divide(a, b int) (int, int) {\n    return a / b, a % b\n}\n\nq, r := divide(17, 5)\nfmt.Println(q, r)`,
      options: ["3 2", "3.4 0", "2 3", "Compile error"],
      answer: 0,
    },
    {
      question: "What does this print?",
      code: `m := map[string]int{"go": 1}\nm["go"]++\nv, ok := m["rust"]\nfmt.Println(m["go"], v, ok)`,
      options: ["1 0 false", "2 0 false", "2 nil false", "Runtime panic"],
      answer: 1,
    },
    {
      question: "What does this print?",
      code: `for i := 0; i < 3; i++ {\n    defer fmt.Print(i)\n}`,
      options: ["012", "210", "333", "Nothing"],
      answer: 1,
    },
    {
      question: "What does this print?",
      code: `s := "hello"\nfmt.Println(strings.ToUpper(s[:2]))`,
      options: ["HELLO", "HE", "he", "LL"],
      answer: 1,
    },
  ],
};

export const QUIZ_LANGUAGES = Object.keys(QUIZ_BANK);
