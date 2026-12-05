// Java skill-check questions. options[0] is always the correct answer (the app shuffles them).
// Code snippets show the interesting part; imports and the main method are left out.

import type { QuizBank } from "../quiz";

export const JAVA: QuizBank = {
  language: "Java",
  codeLang: "java",
  topics: {
    syntax: "Syntax & types",
    strings: "Strings",
    collections: "Collections",
    oop: "Classes & OOP",
    exceptions: "Exceptions",
    interfaces: "Interfaces & generics",
    streams: "Streams & lambdas",
  },
  questions: [
    // ---- Level 1: basics ----
    {
      id: "java-1-1", level: 1, topic: "syntax", type: "output",
      question: "What does this print?",
      code: `int done = 7;\nint total = 2;\nSystem.out.println(done / total);`,
      options: ["3", "3.5", "4", "3.0"],
      explanation: "Dividing two ints gives an int; the .5 is dropped (not rounded).",
    },
    {
      id: "java-1-2", level: 1, topic: "strings", type: "output",
      question: "What does this print?",
      code: `String repo = "first-commit";\nSystem.out.println(repo.length() + " " + repo.toUpperCase());`,
      options: ["12 FIRST-COMMIT", "11 FIRST-COMMIT", "12 First-Commit", "12 first-commit"],
      explanation: "\"first-commit\" has 12 characters (the dash counts). toUpperCase() returns an uppercase copy.",
    },
    {
      id: "java-1-3", level: 1, topic: "collections", type: "output",
      question: "What does this print?",
      code: `List<String> labels = new ArrayList<>();\nlabels.add("bug");\nlabels.add("docs");\nlabels.add(0, "help");\nSystem.out.println(labels);`,
      options: ["[help, bug, docs]", "[bug, docs, help]", "[help, docs]", "[bug, help, docs]"],
      explanation: "add(0, ...) inserts at position 0, pushing the other items to the right.",
    },
    {
      id: "java-1-4", level: 1, topic: "strings", type: "bug",
      question: `Sometimes this prints nothing even though status is "open". What's the bug?`,
      code: `String status = readStatusFromFile(); // "open"\nif (status == "open") {\n    System.out.println("Open issue");\n}`,
      options: [
        `== compares object references; use status.equals("open")`,
        "The if needs a semicolon",
        "Strings can't be compared in Java",
        "println only works with numbers",
      ],
      explanation: "A string read from a file is a different object from the literal \"open\". equals() compares the text.",
    },
    {
      id: "java-1-5", level: 1, topic: "oop", type: "read",
      question: "What does this.title = title; do?",
      code: `public class Issue {\n    private String title;\n\n    public Issue(String title) {\n        this.title = title;\n    }\n}`,
      options: [
        "Stores the constructor's argument in the object's own title field",
        "Compares the two titles",
        "Creates a new class called title",
        "Prints the title",
      ],
      explanation: "this.title is the field; title alone is the parameter. The constructor copies one into the other.",
    },
    {
      id: "java-1-6", level: 1, topic: "exceptions", type: "output",
      question: "What does this print?",
      code: `int[] counts = {3, 5};\ntry {\n    System.out.println(counts[2]);\n} catch (ArrayIndexOutOfBoundsException e) {\n    System.out.println("No third value");\n}`,
      options: ["No third value", "0", "5", "null"],
      explanation: "Indexes start at 0, so counts[2] is past the end. The exception is caught and the message is printed.",
    },
    {
      id: "java-1-7", level: 1, topic: "syntax", type: "fix",
      question: "This doesn't compile. Which change fixes it?",
      code: `public static add(int a, int b) {\n    return a + b;\n}`,
      options: [
        "Add the return type: public static int add(int a, int b)",
        "Remove the return statement",
        "Rename the method to Add",
        "Move the method outside the class",
      ],
      explanation: "Every Java method needs a return type (or void). This one returns an int.",
    },
    {
      id: "java-1-8", level: 1, topic: "collections", type: "concept",
      question: "You need to check quickly whether a username is already taken, among 100,000 users. Which fits best?",
      options: ["HashSet<String>", "ArrayList<String>", "String[]", "LinkedList<String>"],
      explanation: "HashSet.contains() is almost instant. Lists and arrays check one item at a time.",
    },
    {
      id: "java-1-9", level: 1, topic: "syntax", type: "output",
      question: "What does this print?",
      code: `int sum = 0;\nfor (int i = 1; i <= 4; i++) {\n    sum += i;\n}\nSystem.out.println(sum);`,
      options: ["10", "6", "4", "15"],
      explanation: "The loop adds 1 + 2 + 3 + 4 (i <= 4 includes 4).",
    },

    // ---- Level 2: intermediate ----
    {
      id: "java-2-1", level: 2, topic: "oop", type: "output",
      question: "What does this print?",
      code: `class Counter {\n    static int created = 0;\n    int id;\n\n    Counter() {\n        created++;\n        id = created;\n    }\n}\n\n// in main:\nCounter a = new Counter();\nCounter b = new Counter();\nSystem.out.println(a.id + " " + b.id + " " + Counter.created);`,
      options: ["1 2 2", "1 1 2", "2 2 2", "1 2 1"],
      explanation: "static created is shared by all Counters; id belongs to each object and keeps the value it got.",
    },
    {
      id: "java-2-2", level: 2, topic: "collections", type: "output",
      question: "What does this print?",
      code: `Map<String, Integer> stars = new HashMap<>();\nstars.put("fc", 10);\nstars.merge("fc", 5, Integer::sum);\nSystem.out.println(stars.getOrDefault("fc", 0) + stars.getOrDefault("x", 0));`,
      options: ["15", "10", "5", "NullPointerException"],
      explanation: "merge adds 5 to the existing 10. getOrDefault gives 0 for the missing key \"x\".",
    },
    {
      id: "java-2-3", level: 2, topic: "exceptions", type: "fix",
      question: "For repos owned by organizations getOwner() returns null, and this crashes with a NullPointerException. Which change fixes it safely?",
      code: `public String ownerName(Repo repo) {\n    return repo.getOwner().getName().trim();\n}`,
      options: [
        "Check whether getOwner() is null first, and return a fallback name",
        "Wrap it in try/catch (Exception e) and ignore the error",
        "Call trim() before getName()",
        "Make the method static",
      ],
      explanation: "Handle the null case on purpose. Swallowing every exception would hide other bugs too.",
    },
    {
      id: "java-2-4", level: 2, topic: "strings", type: "output",
      question: "What does this print?",
      code: `String title = "fix bug";\ntitle.toUpperCase();\ntitle.concat("!");\nSystem.out.println(title);`,
      options: ["fix bug", "FIX BUG!", "FIX BUG", "fix bug!"],
      explanation: "Strings can't change. Those methods return new strings, which are thrown away here.",
    },
    {
      id: "java-2-5", level: 2, topic: "interfaces", type: "concept",
      question: "Why does a project write code against Notifier instead of EmailNotifier?",
      code: `interface Notifier {\n    void send(String msg);\n}\n\nclass EmailNotifier implements Notifier {\n    public void send(String msg) { /* ... */ }\n}`,
      options: [
        "So another notifier (like Slack) can be swapped in without changing the calling code",
        "Interfaces make the code run faster",
        "Classes can't have methods without an interface",
        "So the code doesn't need tests",
      ],
      explanation: "Code that only needs \"something that can send\" shouldn't care which one it gets. That also makes testing easy.",
    },
    {
      id: "java-2-6", level: 2, topic: "streams", type: "output",
      question: "What does this print?",
      code: `List<Integer> ids = List.of(4, 1, 3, 2);\nList<Integer> result = ids.stream()\n    .filter(n -> n % 2 == 0)\n    .map(n -> n * 10)\n    .sorted()\n    .toList();\nSystem.out.println(result);`,
      options: ["[20, 40]", "[40, 20]", "[10, 20, 30, 40]", "[2, 4]"],
      explanation: "Keep the even numbers (4, 2), multiply by 10 (40, 20), then sort (20, 40).",
    },
    {
      id: "java-2-7", level: 2, topic: "collections", type: "fix",
      question: "This throws ConcurrentModificationException. Which change fixes it?",
      code: `for (String label : labels) {\n    if (label.isBlank()) {\n        labels.remove(label);\n    }\n}`,
      options: [
        "Replace the loop with labels.removeIf(String::isBlank);",
        "Use a while (true) loop instead",
        "Make labels final",
        "Call labels.clear() before the loop",
      ],
      explanation: "You can't remove from a list while a for-each loop is walking it. removeIf does it safely.",
    },
    {
      id: "java-2-8", level: 2, topic: "oop", type: "output",
      question: "What does this print?",
      code: `class Tag {\n    String name;\n    Tag(String name) { this.name = name; }\n}\n\n// in main:\nSet<Tag> tags = new HashSet<>();\ntags.add(new Tag("bug"));\ntags.add(new Tag("bug"));\nSystem.out.println(tags.size());`,
      options: ["2", "1", "0", "Error"],
      explanation: "Tag doesn't override equals() and hashCode(), so two Tag objects are always different, even with the same name.",
    },

    // ---- Level 3: advanced ----
    {
      id: "java-3-1", level: 3, topic: "interfaces", type: "bug",
      question: "Why doesn't this line compile?",
      code: `List<Object> items = new ArrayList<String>();`,
      options: [
        "Generics don't work that way: a List<String> is not a List<Object>",
        "ArrayList can't hold Strings",
        "List must be written in lowercase",
        "Object is not a real class",
      ],
      explanation: "If it were allowed, you could add an Integer to a list of Strings. Use List<? extends Object> or List<String>.",
    },
    {
      id: "java-3-2", level: 3, topic: "streams", type: "read",
      question: "What is busy?",
      code: `record Issue(String repo, int comments) {}\n\nMap<String, Long> busy = issues.stream()\n    .filter(i -> i.comments() > 5)\n    .collect(Collectors.groupingBy(Issue::repo, Collectors.counting()));`,
      options: [
        "For each repo, how many of its issues have more than 5 comments",
        "The total number of comments per repo",
        "A list of the issues with more than 5 comments",
        "The repo with the most comments",
      ],
      explanation: "filter keeps issues with 6+ comments, groupingBy sorts them by repo, and counting() counts each group.",
    },
    {
      id: "java-3-3", level: 3, topic: "exceptions", type: "output",
      question: "What does this print?",
      code: `static int parse(String s) {\n    try {\n        return Integer.parseInt(s);\n    } catch (NumberFormatException e) {\n        return -1;\n    } finally {\n        System.out.print("done ");\n    }\n}\n\n// in main:\nSystem.out.println(parse("12") + parse("x"));`,
      options: ["done done 11", "11 done done", "done 11", "done done 12"],
      explanation: "Both calls run (each prints \"done \" in finally) before the sum 12 + (-1) = 11 is printed.",
    },
    {
      id: "java-3-4", level: 3, topic: "oop", type: "concept",
      question: "Why is a record like this handy for small data classes?",
      code: `record Point(int x, int y) {}`,
      options: [
        "It generates the constructor, getters, equals, hashCode and toString, and its fields are final",
        "It makes the class mutable and faster",
        "A record can extend any class",
        "It saves the data to a database",
      ],
      explanation: "Records remove a lot of boilerplate for classes that just hold data.",
    },
    {
      id: "java-3-5", level: 3, topic: "strings", type: "concept",
      question: "A reviewer asks you to change this loop over 50,000 issues. Why?",
      code: `String report = "";\nfor (Issue i : issues) {\n    report += i.title() + "\\n";\n}`,
      options: [
        "Each += builds a whole new String, so it gets slow; use a StringBuilder",
        "+= doesn't work on Strings",
        `"\\n" doesn't work on Windows`,
        "A for-each loop can't read records",
      ],
      explanation: "Strings can't change, so += copies the whole report each time. StringBuilder appends in place.",
    },
    {
      id: "java-3-6", level: 3, topic: "collections", type: "output",
      question: "What does this print?",
      code: `Map<String, Integer> m = new TreeMap<>();\nm.put("docs", 2);\nm.put("bug", 5);\nm.put("ci", 1);\nSystem.out.println(m.keySet());`,
      options: ["[bug, ci, docs]", "[docs, bug, ci]", "[ci, docs, bug]", "[bug, docs, ci]"],
      explanation: "A TreeMap keeps its keys sorted (here A to Z), no matter the order you add them.",
    },
    {
      id: "java-3-7", level: 3, topic: "syntax", type: "output",
      question: "What does this print?",
      code: `int max = Integer.MAX_VALUE;\nSystem.out.println(max + 1 < max);`,
      options: ["true", "false", "ArithmeticException", "It doesn't compile"],
      explanation: "int overflows silently: MAX_VALUE + 1 wraps around to the smallest int, which is less than max.",
    },
  ],
};
