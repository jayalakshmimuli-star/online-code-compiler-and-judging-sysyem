export const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

export const LANGUAGES = [
  {
    id: "python",
    name: "Python 3",
    extension: ".py",
    monacoLang: "python",
    starterCode: `import sys

def solve():
    # Read all inputs from standard input
    input_data = sys.stdin.read().split()
    if not input_data:
        return
    
    # Write your solution here
    print("Hello, CodeArena!")

if __name__ == '__main__':
    solve()
`
  },
  {
    id: "cpp",
    name: "C++17",
    extension: ".cpp",
    monacoLang: "cpp",
    starterCode: `#include <iostream>
#include <vector>
#include <string>
#include <algorithm>

using namespace std;

int main() {
    ios_base::sync_with_stdio(false);
    cin.tie(NULL);

    // Write your solution here
    cout << "Hello, CodeArena!" << "\\n";

    return 0;
}
`
  },
  {
    id: "c",
    name: "C",
    extension: ".c",
    monacoLang: "c",
    starterCode: `#include <stdio.h>
#include <stdlib.h>
#include <string.h>

int main() {
    // Write your solution here
    printf("Hello, CodeArena!\\n");
    return 0;
}
`
  },
  {
    id: "java",
    name: "Java 17",
    extension: ".java",
    monacoLang: "java",
    starterCode: `import java.util.*;
import java.io.*;

public class Solution {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);

        // Write your solution here
        System.out.println("Hello, CodeArena!");
    }
}
`
  }
];

export const DIFFICULTY_COLORS = {
  easy: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
  medium: "text-amber-400 bg-amber-500/10 border-amber-500/20",
  hard: "text-rose-400 bg-rose-500/10 border-rose-500/20"
};

export const VERDICT_COLORS = {
  "Accepted": { text: "text-emerald-400", bg: "bg-emerald-500/10", border: "border-emerald-500/20", badge: "emerald" },
  "Wrong Answer": { text: "text-rose-400", bg: "bg-rose-500/10", border: "border-rose-500/20", badge: "rose" },
  "Compilation Error": { text: "text-amber-400", bg: "bg-amber-500/10", border: "border-amber-500/20", badge: "amber" },
  "Runtime Error": { text: "text-red-400", bg: "bg-red-500/10", border: "border-red-500/20", badge: "red" },
  "Time Limit Exceeded": { text: "text-yellow-400", bg: "bg-yellow-500/10", border: "border-yellow-500/20", badge: "yellow" },
  "Memory Limit Exceeded": { text: "text-purple-400", bg: "bg-purple-500/10", border: "border-purple-500/20", badge: "purple" },
  "Internal Error": { text: "text-slate-400", bg: "bg-slate-500/10", border: "border-slate-500/20", badge: "slate" }
};

export const DSA_TOPICS = [
  "All",
  "Arrays",
  "Strings",
  "Linked Lists",
  "Stacks",
  "Queues",
  "Trees",
  "Graphs",
  "Dynamic Programming",
  "Greedy",
  "Binary Search",
  "Sorting",
  "Mathematics",
  "Recursion",
  "Backtracking"
];
