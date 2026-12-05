// Go skill-check questions. options[0] is always the correct answer (the app shuffles them).
// Snippets leave out "package main" and imports; short ones are the body of main().

import type { QuizBank } from "../quiz";

export const GO: QuizBank = {
  language: "Go",
  codeLang: "go",
  topics: {
    syntax: "Syntax & types",
    slices: "Slices & maps",
    functions: "Functions & errors",
    structs: "Structs & methods",
    interfaces: "Interfaces",
    concurrency: "Goroutines & channels",
    packages: "Packages & modules",
  },
  questions: [
    // ---- Level 1: basics ----
    {
      id: "go-1-1", level: 1, topic: "syntax", type: "output",
      question: "What does this print?",
      code: `done, total := 7, 2\nfmt.Println(done/total, done%total)`,
      options: ["3 1", "3.5 1", "3 0", "4 1"],
      explanation: "Dividing two ints gives an int (the fraction is dropped), and % gives the remainder.",
    },
    {
      id: "go-1-2", level: 1, topic: "slices", type: "output",
      question: "What does this print?",
      code: `labels := []string{"bug", "docs"}\nlabels = append(labels, "ui")\nfmt.Println(len(labels), labels[2])`,
      options: ["3 ui", "2 docs", "3 docs", "2 ui"],
      explanation: "append returns the slice with \"ui\" added at the end, at index 2.",
    },
    {
      id: "go-1-3", level: 1, topic: "slices", type: "output",
      question: "What does this print?",
      code: `stars := map[string]int{"fc": 10}\nfmt.Println(stars["fc"], stars["unknown"])`,
      options: ["10 0", "10 nil", "It panics", "10 -1"],
      explanation: "Reading a missing key gives the zero value of the type, which is 0 for int. Use v, ok := m[k] to tell them apart.",
    },
    {
      id: "go-1-4", level: 1, topic: "functions", type: "output",
      question: "What does this print?",
      code: `func divide(a, b int) (int, int) {\n    return a / b, a % b\n}\n\nfunc main() {\n    q, r := divide(17, 5)\n    fmt.Println(q, r)\n}`,
      options: ["3 2", "3.4 0", "2 3", "17 5"],
      explanation: "Go functions can return several values. 17 / 5 is 3 with remainder 2.",
    },
    {
      id: "go-1-5", level: 1, topic: "functions", type: "concept",
      question: "What is the usual next line in Go code?",
      code: `data, err := os.ReadFile("config.json")`,
      options: [
        "if err != nil { return err }",
        "try { } catch (err) { }",
        "err.throw()",
        "if data == 0 { panic() }",
      ],
      explanation: "Go has no exceptions. Functions return an error value, and you check it right away.",
    },
    {
      id: "go-1-6", level: 1, topic: "syntax", type: "bug",
      question: "This doesn't compile. Why?",
      code: `func main() {\n    count := 5\n    fmt.Println("hello")\n}`,
      options: [
        "count is declared but never used, and Go doesn't allow unused variables",
        "main must return an int",
        "fmt.Println needs a semicolon",
        ":= only works outside functions",
      ],
      explanation: "Unused variables (and unused imports) are compile errors in Go. Use it or remove it.",
    },
    {
      id: "go-1-7", level: 1, topic: "structs", type: "output",
      question: "What does this print?",
      code: `type Issue struct {\n    Title string\n    Done  bool\n}\n\nfunc main() {\n    i := Issue{Title: "Fix typo"}\n    fmt.Println(i.Title, i.Done)\n}`,
      options: ["Fix typo false", "Fix typo nil", "Fix typo", "It doesn't compile"],
      explanation: "Fields you don't set get their zero value: false for a bool.",
    },
    {
      id: "go-1-8", level: 1, topic: "packages", type: "concept",
      question: "How do you add a dependency to a Go module?",
      options: ["go get github.com/user/lib", "npm install lib", "pip install lib", "go build lib.json"],
      explanation: "go get downloads the module and records it in go.mod.",
    },
    {
      id: "go-1-9", level: 1, topic: "syntax", type: "fix",
      question: `This fails with "no new variables on left side of :=". Which change fixes it?`,
      code: `func main() {\n    name := "fc"\n    name := "firstcommit"\n    fmt.Println(name)\n}`,
      options: [
        `Use name = "firstcommit" on the second line`,
        `Use var name = "firstcommit" on the second line`,
        "Rename main to Main",
        "Add a semicolon after each line",
      ],
      explanation: ":= declares a new variable. To change an existing one, use plain =.",
    },

    // ---- Level 2: intermediate ----
    {
      id: "go-2-1", level: 2, topic: "slices", type: "output",
      question: "What does this print?",
      code: `a := []int{1, 2, 3}\nb := a[:2]\nb[0] = 9\nfmt.Println(a)`,
      options: ["[9 2 3]", "[1 2 3]", "[9 2]", "[1 9 3]"],
      explanation: "b is a view into the same underlying array as a, so changing b[0] changes a[0] too.",
    },
    {
      id: "go-2-2", level: 2, topic: "structs", type: "output",
      question: "What does this print?",
      code: `type Counter struct{ n int }\n\nfunc (c Counter) AddValue()    { c.n++ }\nfunc (c *Counter) AddPointer() { c.n++ }\n\nfunc main() {\n    c := Counter{}\n    c.AddValue()\n    c.AddPointer()\n    fmt.Println(c.n)\n}`,
      options: ["1", "2", "0", "It doesn't compile"],
      explanation: "A value receiver works on a copy, so AddValue changes nothing. The pointer receiver changes the real c.",
    },
    {
      id: "go-2-3", level: 2, topic: "packages", type: "concept",
      question: "Why does json.Marshal skip the title field but include Stars?",
      code: "type Repo struct {\n    title string\n    Stars int\n}",
      options: [
        "Only fields starting with a capital letter are exported, so other packages (like encoding/json) can't see title",
        "Lowercase fields are always empty",
        "json only reads the last field",
        "title is a reserved word",
      ],
      explanation: "In Go, capitalised names are public (exported); lowercase names are private to their package.",
    },
    {
      id: "go-2-4", level: 2, topic: "interfaces", type: "read",
      question: `What does alert(Slack{Channel: "dev"}) return?`,
      code: `type Notifier interface {\n    Notify(msg string) string\n}\n\ntype Slack struct{ Channel string }\n\nfunc (s Slack) Notify(msg string) string {\n    return "#" + s.Channel + ": " + msg\n}\n\nfunc alert(n Notifier) string {\n    return n.Notify("build failed")\n}`,
      options: ["#dev: build failed", "build failed", "#Channel: build failed", "It doesn't compile: Slack doesn't say it implements Notifier"],
      explanation: "Slack has a Notify method, so it satisfies Notifier automatically. Go needs no \"implements\" keyword.",
    },
    {
      id: "go-2-5", level: 2, topic: "functions", type: "bug",
      question: "When PORT isn't set, the server starts on port 0. What's the bug?",
      code: `func loadPort() int {\n    port, _ := strconv.Atoi(os.Getenv("PORT"))\n    return port\n}`,
      options: [
        "The error from Atoi is thrown away with _, so a failed parse silently gives 0",
        "Atoi only reads hexadecimal",
        "os.Getenv panics when the variable is missing",
        "The return value must be in parentheses",
      ],
      explanation: "Getenv returns \"\" when PORT is missing, and Atoi(\"\") fails. Check the error and use a default port.",
    },
    {
      id: "go-2-6", level: 2, topic: "concurrency", type: "output",
      question: "What does this print?",
      code: `var wg sync.WaitGroup\nvar mu sync.Mutex\ntotal := 0\nfor i := 1; i <= 3; i++ {\n    wg.Add(1)\n    go func(n int) {\n        defer wg.Done()\n        mu.Lock()\n        total += n\n        mu.Unlock()\n    }(i)\n}\nwg.Wait()\nfmt.Println(total)`,
      options: ["6", "0", "3", "It changes every run"],
      explanation: "Wait() blocks until all 3 goroutines are done, and the mutex stops them from clashing. 1 + 2 + 3 = 6.",
    },
    {
      id: "go-2-7", level: 2, topic: "slices", type: "output",
      question: "What does this print?",
      code: `type Task struct{ Done bool }\n\ntasks := []Task{{}, {}}\nfor _, t := range tasks {\n    t.Done = true\n}\nfmt.Println(tasks[0].Done)`,
      options: ["false", "true", "nil", "It doesn't compile"],
      explanation: "t is a copy of each item. To change the slice, use tasks[i].Done = true with the index.",
    },
    {
      id: "go-2-8", level: 2, topic: "structs", type: "fix",
      question: `GitHub's JSON has "full_name": "owner/repo", but after json.Unmarshal FullName is empty. Which change fixes it?`,
      code: `type Repo struct {\n    FullName string\n}`,
      options: [
        "Add a struct tag: FullName string `json:\"full_name\"`",
        "Rename the field to fullName",
        "Make the field a pointer",
        "Use map[string]int instead",
      ],
      explanation: "The json package matches field names, and \"full_name\" doesn't match FullName. A tag gives the exact JSON name.",
    },

    // ---- Level 3: advanced ----
    {
      id: "go-3-1", level: 3, topic: "concurrency", type: "bug",
      question: `This crashes with "all goroutines are asleep - deadlock!". Why?`,
      code: `func main() {\n    results := make(chan string)\n    results <- "done"\n    fmt.Println(<-results)\n}`,
      options: [
        "Sending on an unbuffered channel waits for a receiver, and nothing can receive yet",
        "Channels can only hold numbers",
        "fmt.Println can't read from channels",
        "make() needs a size of at least 10",
      ],
      explanation: "The send blocks main forever. Send from another goroutine, or use a buffered channel.",
    },
    {
      id: "go-3-2", level: 3, topic: "functions", type: "concept",
      question: "Why use errors.Is instead of err == os.ErrNotExist?",
      code: `if errors.Is(err, os.ErrNotExist) {\n    // create a default config\n}`,
      options: [
        "errors.Is also matches when the error was wrapped with more context (fmt.Errorf with %w)",
        "== doesn't compile for errors",
        "errors.Is is much faster",
        "os.ErrNotExist is a string",
      ],
      explanation: "Wrapped errors keep the original inside. errors.Is looks through the whole chain.",
    },
    {
      id: "go-3-3", level: 3, topic: "concurrency", type: "output",
      question: "What does this print?",
      code: `ch := make(chan int, 3)\nfor i := 1; i <= 3; i++ {\n    ch <- i * i\n}\nclose(ch)\n\nsum := 0\nfor v := range ch {\n    sum += v\n}\nfmt.Println(sum)`,
      options: ["14", "6", "9", "It deadlocks"],
      explanation: "The buffer holds all 3 values (1, 4, 9). After close, range reads them and then stops. 1 + 4 + 9 = 14.",
    },
    {
      id: "go-3-4", level: 3, topic: "functions", type: "output",
      question: "What does this print?",
      code: `func main() {\n    for i := 1; i <= 3; i++ {\n        defer fmt.Print(i, " ")\n    }\n    fmt.Print("start ")\n}`,
      options: ["start 3 2 1", "start 1 2 3", "1 2 3 start", "3 2 1 start"],
      explanation: "Deferred calls run when main returns, last one first. Each one remembers i from when defer ran.",
    },
    {
      id: "go-3-5", level: 3, topic: "slices", type: "output",
      question: "What does this print?",
      code: `func addLabel(labels []string, l string) {\n    labels = append(labels, l)\n}\n\nfunc main() {\n    labels := []string{"bug"}\n    addLabel(labels, "docs")\n    fmt.Println(len(labels))\n}`,
      options: ["1", "2", "0", "It panics"],
      explanation: "append returns a new slice header, but only the function's copy gets it. Return the slice to keep the change.",
    },
    {
      id: "go-3-6", level: 3, topic: "interfaces", type: "bug",
      question: "Why doesn't the last line compile?",
      code: `type Saver interface{ Save() error }\n\ntype File struct{ path string }\n\nfunc (f *File) Save() error { return nil }\n\nvar s Saver = File{path: "a.txt"}`,
      options: [
        "Save has a pointer receiver, so only *File implements Saver; use &File{...}",
        "Interface methods can't return error",
        "File needs an exported field",
        "var can't be used with interfaces",
      ],
      explanation: "Methods with a pointer receiver belong to *File, not File.",
    },
    {
      id: "go-3-7", level: 3, topic: "packages", type: "concept",
      question: "A Go project has a folder internal/auth. What does the name internal mean?",
      options: [
        "Only code inside the same module (under internal's parent folder) can import it",
        "go build ignores it",
        "It holds only tests",
        "It's where passwords are stored",
      ],
      explanation: "The Go tool enforces internal/: other projects can't import those packages, so maintainers can change them freely.",
    },
  ],
};
