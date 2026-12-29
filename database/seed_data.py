import sys
import os
from datetime import datetime, timezone, timedelta

# Add backend directory to path
backend_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "../backend"))
root_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
if backend_dir not in sys.path:
    sys.path.insert(0, backend_dir)
if root_dir not in sys.path:
    sys.path.insert(0, root_dir)

from app.database.database import Base, engine, SessionLocal
from app.models.models import (
    User, UserProfile, Problem, TestCase, Tag, Contest, ContestProblem,
    Achievement, DailyChallenge
)
from app.core.security import get_password_hash

def get_starter_templates(problem_title: str, topic: str):
    """Generates clean, language-specific starter code for each problem"""
    py_code = f"""import sys

def solve():
    # Read standard input
    input_data = sys.stdin.read().split()
    if not input_data:
        return
    
    # Solution for {problem_title} ({topic})
    # TODO: Implement your logic here
    pass

if __name__ == '__main__':
    solve()
"""

    cpp_code = f"""#include <iostream>
#include <vector>
#include <string>
#include <algorithm>

using namespace std;

// Solution for {problem_title} ({topic})
int main() {{
    ios_base::sync_with_stdio(false);
    cin.tie(NULL);

    // TODO: Read inputs and implement solution

    return 0;
}}
"""

    c_code = f"""#include <stdio.h>
#include <stdlib.h>
#include <string.h>

// Solution for {problem_title} ({topic})
int main() {{
    // TODO: Read inputs and implement solution

    return 0;
}}
"""

    java_code = f"""import java.util.*;
import java.io.*;

// Solution for {problem_title} ({topic})
public class Solution {{
    public static void main(String[] args) {{
        Scanner scanner = new Scanner(System.in);
        // TODO: Read inputs and implement solution
    }}
}}
"""
    return c_code, cpp_code, java_code, py_code

def seed_database():
    print("Recreating clean schema in database...")
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    try:
        print("Seeding Users...")
        # 1. Admin User
        admin_user = db.query(User).filter(User.username == "admin").first()
        if not admin_user:
            admin_user = User(
                username="admin",
                email="admin@codearena.com",
                hashed_password=get_password_hash("Admin123!"),
                role="admin",
                is_active=True
            )
            db.add(admin_user)
            db.commit()
            db.refresh(admin_user)

            admin_profile = UserProfile(
                user_id=admin_user.id,
                full_name="CodeArena Administrator",
                bio="Platform administrator and judging systems architect.",
                total_xp=5000,
                user_rank="Master",
                current_streak=14,
                max_streak=30,
                last_activity_date=datetime.now(timezone.utc)
            )
            db.add(admin_profile)
            db.commit()

        # 2. Demo Users
        demo_users_data = [
            ("alex_coder", "alex@codearena.com", "Alex Chen", 2450, "Coder", 5),
            ("sarah_dev", "sarah@codearena.com", "Sarah Jenkins", 1200, "Apprentice", 3),
            ("dev_ninja", "ninja@codearena.com", "Kenji Sato", 8200, "Grandmaster", 21),
            ("elena_algo", "elena@codearena.com", "Elena Rostova", 4100, "Master", 9),
        ]
        for uname, uemail, ufullname, uxp, urank, ustreak in demo_users_data:
            if not db.query(User).filter(User.username == uname).first():
                user = User(
                    username=uname,
                    email=uemail,
                    hashed_password=get_password_hash("User123!"),
                    role="user",
                    is_active=True
                )
                db.add(user)
                db.commit()
                db.refresh(user)

                prof = UserProfile(
                    user_id=user.id,
                    full_name=ufullname,
                    bio="Passionate competitive programmer on CodeArena.",
                    total_xp=uxp,
                    user_rank=urank,
                    current_streak=ustreak,
                    max_streak=ustreak + 4,
                    last_activity_date=datetime.now(timezone.utc)
                )
                db.add(prof)
                db.commit()

        print("Seeding Achievements...")
        achievements_data = [
            ("First Blood", "first-blood", "Solve your very first programming problem on CodeArena.", "Zap", 100, "beginner"),
            ("Problem Solver", "problem-solver", "Solve 5 distinct coding problems.", "CheckCircle", 250, "practice"),
            ("Algorithm Master", "algorithm-master", "Solve 15 diverse algorithmic challenges.", "Award", 500, "mastery"),
            ("7-Day Streak", "7-day-streak", "Maintain a daily coding streak for 7 consecutive days.", "Flame", 350, "consistency"),
            ("Debugging Master", "debugging-master", "Submit a solution that passes all test cases after a previous failure.", "Bug", 200, "resilience"),
            ("Contest Champion", "contest-champion", "Participate in a timed programming contest.", "Trophy", 300, "competitive")
        ]
        for aname, aslug, adesc, aicon, axp, acat in achievements_data:
            if not db.query(Achievement).filter(Achievement.slug == aslug).first():
                ach = Achievement(
                    name=aname, slug=aslug, description=adesc, badge_icon=aicon, xp_reward=axp, category=acat
                )
                db.add(ach)
        db.commit()

        print("Seeding 30 Programming Problems (10 Easy, 10 Medium, 10 Hard)...")
        raw_problems = [
            # ==========================================
            # 10 EASY PROBLEMS
            # ==========================================
            # 1. Two Sum (Arrays)
            {
                "title": "Two Sum", "slug": "two-sum", "difficulty": "easy", "topic": "Arrays",
                "desc": "Given an array of integers `nums` and an integer `target`, return indices of the two numbers such that they add up to `target`. You may assume that each input would have exactly one solution, and you may not use the same element twice.",
                "input_format": "First line contains N and target. Second line contains N space-separated integers.",
                "output_format": "Two space-separated 0-based indices.",
                "constraints": "2 <= N <= 10^4\n-10^9 <= nums[i] <= 10^9\n-10^9 <= target <= 10^9",
                "sample_input": "4 9\n2 7 11 15", "sample_output": "0 1", "sample_explanation": "nums[0] + nums[1] == 2 + 7 == 9.",
                "tags": ["Array", "Hash Table"],
                "test_cases": [
                    ("4 9\n2 7 11 15", "0 1", True),
                    ("3 6\n3 2 4", "1 2", True),
                    ("2 6\n3 3", "0 1", False),
                    ("5 10\n1 2 3 7 5", "2 3", False),
                    ("4 -2\n-5 3 10 2", "0 1", False)
                ]
            },
            # 2. Reverse a String (Strings)
            {
                "title": "Reverse a String", "slug": "reverse-string", "difficulty": "easy", "topic": "Strings",
                "desc": "Given a string `s`, reverse the string and print the result.",
                "input_format": "A single line containing the string `s`.",
                "output_format": "The reversed string.",
                "constraints": "1 <= |s| <= 10^5",
                "sample_input": "hello", "sample_output": "olleh", "sample_explanation": "The reverse of 'hello' is 'olleh'.",
                "tags": ["String", "Two Pointers"],
                "test_cases": [
                    ("hello", "olleh", True),
                    ("CodeArena", "anerAedoC", True),
                    ("racecar", "racecar", False),
                    ("antigravity", "ytivargitna", False),
                    ("12345", "54321", False)
                ]
            },
            # 3. Valid Parentheses (Stacks)
            {
                "title": "Valid Parentheses", "slug": "valid-parentheses", "difficulty": "easy", "topic": "Stacks",
                "desc": "Given a string `s` containing just the characters '(', ')', '{', '}', '[' and ']', determine if the input string is valid. Open brackets must be closed by the same type of brackets in the correct order.",
                "input_format": "A single string s of brackets.",
                "output_format": "true or false",
                "constraints": "1 <= |s| <= 10^4",
                "sample_input": "()[]{}", "sample_output": "true", "sample_explanation": "All bracket pairs match in proper order.",
                "tags": ["Stack", "String"],
                "test_cases": [
                    ("()[]{}", "true", True),
                    ("(]", "false", True),
                    ("([{}])", "true", False),
                    ("(((", "false", False),
                    ("{[()]}", "true", False)
                ]
            },
            # 4. Binary Search (Searching)
            {
                "title": "Binary Search", "slug": "binary-search", "difficulty": "easy", "topic": "Searching",
                "desc": "Given an array of integers `nums` sorted in ascending order, and an integer `target`, write a function to search `target` in `nums`. If `target` exists, return its 0-based index. Otherwise, return -1.",
                "input_format": "First line: N target. Second line: N sorted integers.",
                "output_format": "0-based index or -1.",
                "constraints": "1 <= N <= 10^4, all integers distinct.",
                "sample_input": "6 9\n-1 0 3 5 9 12", "sample_output": "4", "sample_explanation": "9 exists in nums at index 4.",
                "tags": ["Binary Search", "Array"],
                "test_cases": [
                    ("6 9\n-1 0 3 5 9 12", "4", True),
                    ("6 2\n-1 0 3 5 9 12", "-1", True),
                    ("1 5\n5", "0", False),
                    ("3 1\n1 2 3", "0", False),
                    ("5 100\n1 2 3 4 5", "-1", False)
                ]
            },
            # 5. Bubble Sort Swap Count (Sorting)
            {
                "title": "Bubble Sort Swap Count", "slug": "bubble-sort-swap-count", "difficulty": "easy", "topic": "Sorting",
                "desc": "Given an array of N integers, determine the total number of adjacent swaps performed by standard Bubble Sort to sort the array in ascending order.",
                "input_format": "First line: N. Second line: N space-separated integers.",
                "output_format": "Single integer representing total swap count.",
                "constraints": "1 <= N <= 1000",
                "sample_input": "3\n3 2 1", "sample_output": "3", "sample_explanation": "(3,2)->(2,3,1), (3,1)->(2,1,3), (2,1)->(1,2,3). Total 3 swaps.",
                "tags": ["Sorting", "Array"],
                "test_cases": [
                    ("3\n3 2 1", "3", True),
                    ("4\n1 2 3 4", "0", True),
                    ("5\n5 1 4 2 8", "4", False),
                    ("2\n2 1", "1", False),
                    ("6\n6 5 4 3 2 1", "15", False)
                ]
            },
            # 6. Reverse a Singly Linked List (Linked Lists)
            {
                "title": "Reverse a Singly Linked List", "slug": "reverse-singly-linked-list", "difficulty": "easy", "topic": "Linked Lists",
                "desc": "Given the elements of a singly linked list with N nodes, reverse the linked list and output the node values space-separated.",
                "input_format": "First line: N. Second line: N integers.",
                "output_format": "Reversed node values separated by space.",
                "constraints": "1 <= N <= 5000",
                "sample_input": "5\n1 2 3 4 5", "sample_output": "5 4 3 2 1", "sample_explanation": "Reversing 1->2->3->4->5 produces 5->4->3->2->1.",
                "tags": ["Linked List", "Recursion"],
                "test_cases": [
                    ("5\n1 2 3 4 5", "5 4 3 2 1", True),
                    ("2\n1 2", "2 1", True),
                    ("1\n42", "42", False),
                    ("4\n10 20 30 40", "40 30 20 10", False),
                    ("6\n7 6 5 4 3 2", "2 3 4 5 6 7", False)
                ]
            },
            # 7. Implement Queue Using Array (Queues)
            {
                "title": "Implement Queue Using Array", "slug": "implement-queue-using-array", "difficulty": "easy", "topic": "Queues",
                "desc": "Design a FIFO Queue using an array. Support operations: '1 x' pushes x into the queue, '2' pops and outputs the front element (or -1 if empty).",
                "input_format": "First line: Q (queries). Followed by Q lines with operations '1 x' or '2'.",
                "output_format": "Space-separated values popped by query '2'.",
                "constraints": "1 <= Q <= 1000",
                "sample_input": "4\n1 2\n1 3\n2\n2", "sample_output": "2 3", "sample_explanation": "Push 2, push 3, pop 2, pop 3.",
                "tags": ["Queue", "Array"],
                "test_cases": [
                    ("4\n1 2\n1 3\n2\n2", "2 3", True),
                    ("3\n2\n1 5\n2", "-1 5", True),
                    ("5\n1 10\n1 20\n2\n1 30\n2", "10 20", False),
                    ("2\n2\n2", "-1 -1", False),
                    ("6\n1 1\n1 2\n1 3\n2\n2\n2", "1 2 3", False)
                ]
            },
            # 8. Maximum Depth of Binary Tree (Trees)
            {
                "title": "Maximum Depth of Binary Tree", "slug": "maximum-depth-of-binary-tree", "difficulty": "easy", "topic": "Trees",
                "desc": "Given the level-order traversal of a binary tree of N elements (-1 denotes null node), return its maximum depth. The maximum depth is the number of nodes along the longest path from root to leaf.",
                "input_format": "First line: N. Second line: N space-separated integers representing level-order traversal.",
                "output_format": "Single integer representing tree depth.",
                "constraints": "1 <= N <= 10^4",
                "sample_input": "5\n3 9 20 -1 -1", "sample_output": "2", "sample_explanation": "Root 3 has children 9 and 20. Depth is 2.",
                "tags": ["Tree", "Binary Tree", "DFS"],
                "test_cases": [
                    ("5\n3 9 20 -1 -1", "2", True),
                    ("7\n1 2 3 4 -1 -1 5", "3", True),
                    ("1\n1", "1", False),
                    ("3\n1 2 -1", "2", False),
                    ("7\n1 2 3 4 5 6 7", "3", False)
                ]
            },
            # 9. Find Center of Star Graph (Graphs)
            {
                "title": "Find Center of Star Graph", "slug": "find-center-of-star-graph", "difficulty": "easy", "topic": "Graphs",
                "desc": "There is an undirected star graph with n nodes labeled from 1 to n. A star graph is a center node connected to every other node. Given the list of edges, find the center node.",
                "input_format": "First line: E (number of edges). Next E lines contain two integers u v representing an edge.",
                "output_format": "Single integer representing center node.",
                "constraints": "3 <= n <= 10^5, E = n - 1",
                "sample_input": "3\n1 2\n2 3\n4 2", "sample_output": "2", "sample_explanation": "Node 2 connects to 1, 3, and 4. Center is 2.",
                "tags": ["Graph", "Degree"],
                "test_cases": [
                    ("3\n1 2\n2 3\n4 2", "2", True),
                    ("4\n1 2\n5 1\n1 3\n1 4", "1", True),
                    ("2\n3 1\n2 3", "3", False),
                    ("3\n4 5\n5 6\n5 7", "5", False),
                    ("4\n2 8\n8 3\n8 4\n8 5", "8", False)
                ]
            },
            # 10. Climbing Stairs (Dynamic Programming)
            {
                "title": "Climbing Stairs", "slug": "climbing-stairs", "difficulty": "easy", "topic": "Dynamic Programming",
                "desc": "You are climbing a staircase that takes `n` steps to reach the top. Each time you can either climb 1 or 2 steps. In how many distinct ways can you climb to the top?",
                "input_format": "Single integer n.",
                "output_format": "Number of distinct ways.",
                "constraints": "1 <= n <= 45",
                "sample_input": "2", "sample_output": "2", "sample_explanation": "Two ways: 1+1 or 2.",
                "tags": ["Dynamic Programming", "Math"],
                "test_cases": [
                    ("2", "2", True),
                    ("3", "3", True),
                    ("4", "5", False),
                    ("5", "8", False),
                    ("10", "89", False)
                ]
            },

            # ==========================================
            # 10 MEDIUM PROBLEMS
            # ==========================================
            # 11. Maximum Subarray Sum (Arrays)
            {
                "title": "Maximum Subarray Sum", "slug": "maximum-subarray-sum", "difficulty": "medium", "topic": "Arrays",
                "desc": "Given an integer array `nums`, find the contiguous subarray with the largest sum and return its sum (Kadane's Algorithm).",
                "input_format": "First line: N. Second line: N space-separated integers.",
                "output_format": "Single integer representing maximum subarray sum.",
                "constraints": "1 <= N <= 10^5\n-10^4 <= nums[i] <= 10^4",
                "sample_input": "9\n-2 1 -3 4 -1 2 1 -5 4", "sample_output": "6", "sample_explanation": "[4, -1, 2, 1] has largest sum 6.",
                "tags": ["Array", "Dynamic Programming", "Divide and Conquer"],
                "test_cases": [
                    ("9\n-2 1 -3 4 -1 2 1 -5 4", "6", True),
                    ("1\n1", "1", True),
                    ("5\n5 4 -1 7 8", "23", False),
                    ("3\n-3 -2 -1", "-1", False),
                    ("4\n-1 -2 -3 -4", "-1", False)
                ]
            },
            # 12. Longest Substring Without Repeating Characters (Strings)
            {
                "title": "Longest Substring Without Repeating Characters", "slug": "longest-substring-without-repeating-characters", "difficulty": "medium", "topic": "Strings",
                "desc": "Given a string `s`, find the length of the longest substring without duplicate characters.",
                "input_format": "Single line string s.",
                "output_format": "Length of longest substring.",
                "constraints": "0 <= |s| <= 5 * 10^4",
                "sample_input": "abcabcbb", "sample_output": "3", "sample_explanation": "Longest substring is 'abc' with length 3.",
                "tags": ["String", "Sliding Window", "Hash Table"],
                "test_cases": [
                    ("abcabcbb", "3", True),
                    ("bbbbb", "1", True),
                    ("pwwkew", "3", False),
                    ("abcdef", "6", False),
                    ("aab", "2", False)
                ]
            },
            # 13. Search in Rotated Sorted Array (Searching)
            {
                "title": "Search in Rotated Sorted Array", "slug": "search-in-rotated-sorted-array", "difficulty": "medium", "topic": "Searching",
                "desc": "Given an integer array `nums` sorted in ascending order with distinct values, rotated at some unknown pivot, and an integer `target`, return the 0-based index of target, or -1 if not found. Run in O(log n).",
                "input_format": "First line: N target. Second line: N integers.",
                "output_format": "0-based index or -1.",
                "constraints": "1 <= N <= 10^4",
                "sample_input": "7 0\n4 5 6 7 0 1 2", "sample_output": "4", "sample_explanation": "0 is found at index 4.",
                "tags": ["Binary Search", "Array"],
                "test_cases": [
                    ("7 0\n4 5 6 7 0 1 2", "4", True),
                    ("7 3\n4 5 6 7 0 1 2", "-1", True),
                    ("1 0\n0", "0", False),
                    ("3 1\n3 1 2", "1", False),
                    ("5 4\n5 1 2 3 4", "4", False)
                ]
            },
            # 14. Merge Intervals (Sorting)
            {
                "title": "Merge Intervals", "slug": "merge-intervals", "difficulty": "medium", "topic": "Sorting",
                "desc": "Given an array of intervals where intervals[i] = [start, end], merge all overlapping intervals and output the count of merged intervals followed by the sorted merged intervals.",
                "input_format": "First line: N. Next N lines each contain 'start end'.",
                "output_format": "First line: M (merged count). Next M lines: merged 'start end'.",
                "constraints": "1 <= N <= 10^4, 0 <= start <= end <= 10^4",
                "sample_input": "4\n1 3\n2 6\n8 10\n15 18", "sample_output": "3\n1 6\n8 10\n15 18", "sample_explanation": "[1,3] and [2,6] merge into [1,6].",
                "tags": ["Sorting", "Intervals", "Array"],
                "test_cases": [
                    ("4\n1 3\n2 6\n8 10\n15 18", "3\n1 6\n8 10\n15 18", True),
                    ("2\n1 4\n4 5", "1\n1 5", True),
                    ("1\n1 5", "1\n1 5", False),
                    ("3\n1 4\n0 2\n3 5", "1\n0 5", False),
                    ("3\n1 2\n3 4\n5 6", "3\n1 2\n3 4\n5 6", False)
                ]
            },
            # 15. Middle of the Linked List (Linked Lists)
            {
                "title": "Middle of the Linked List", "slug": "middle-of-the-linked-list", "difficulty": "medium", "topic": "Linked Lists",
                "desc": "Given the head of a singly linked list with N nodes, return the value of the middle node. If there are two middle nodes, return the second middle node (using the fast and slow pointer technique).",
                "input_format": "First line: N. Second line: N space-separated integers.",
                "output_format": "Single integer representing value of middle node.",
                "constraints": "1 <= N <= 10^4",
                "sample_input": "5\n1 2 3 4 5", "sample_output": "3", "sample_explanation": "Middle node of 1->2->3->4->5 is 3.",
                "tags": ["Linked List", "Two Pointers"],
                "test_cases": [
                    ("5\n1 2 3 4 5", "3", True),
                    ("6\n1 2 3 4 5 6", "4", True),
                    ("1\n100", "100", False),
                    ("2\n10 20", "20", False),
                    ("7\n1 2 3 4 5 6 7", "4", False)
                ]
            },
            # 16. Min Stack Implementation (Stacks)
            {
                "title": "Min Stack Implementation", "slug": "min-stack-implementation", "difficulty": "medium", "topic": "Stacks",
                "desc": "Design a stack that supports push, pop, top, and retrieving the minimum element in constant O(1) time. Operation 1 x: push x, 2: pop, 3: print min element.",
                "input_format": "First line: Q. Next Q lines contain operations.",
                "output_format": "Space-separated min values produced by query 3.",
                "constraints": "1 <= Q <= 10^4",
                "sample_input": "6\n1 -2\n1 0\n1 -3\n3\n2\n3", "sample_output": "-3 -2", "sample_explanation": "Min is -3, after pop min is -2.",
                "tags": ["Stack", "Design"],
                "test_cases": [
                    ("6\n1 -2\n1 0\n1 -3\n3\n2\n3", "-3 -2", True),
                    ("4\n1 5\n3\n1 2\n3", "5 2", True),
                    ("5\n1 10\n1 20\n3\n2\n3", "10 10", False),
                    ("3\n1 -1\n3\n3", "-1 -1", False),
                    ("7\n1 4\n1 2\n1 6\n3\n2\n3\n2", "2 2", False)
                ]
            },
            # 17. Sliding Window Maximum (Queues)
            {
                "title": "Sliding Window Maximum", "slug": "sliding-window-maximum", "difficulty": "medium", "topic": "Queues",
                "desc": "Given an array of integers `nums` and a sliding window of size `k` moving from left to right, return the max element in each window using a monotonic queue.",
                "input_format": "First line: N k. Second line: N integers.",
                "output_format": "Space-separated maximums for each window.",
                "constraints": "1 <= k <= N <= 10^5",
                "sample_input": "8 3\n1 3 -1 -3 5 3 6 7", "sample_output": "3 3 5 5 6 7", "sample_explanation": "Windows [1 3 -1]->3, [3 -1 -3]->3, [-1 -3 5]->5, etc.",
                "tags": ["Queue", "Monotonic Queue", "Sliding Window"],
                "test_cases": [
                    ("8 3\n1 3 -1 -3 5 3 6 7", "3 3 5 5 6 7", True),
                    ("1 1\n1", "1", True),
                    ("4 2\n4 3 2 1", "4 3 2", False),
                    ("5 3\n1 -1 1 -1 1", "1 1 1", False),
                    ("3 3\n7 2 4", "7", False)
                ]
            },
            # 18. Binary Tree Level Order Traversal (Trees)
            {
                "title": "Binary Tree Level Order Traversal", "slug": "binary-tree-level-order-traversal", "difficulty": "medium", "topic": "Trees",
                "desc": "Given the level-order representation of a binary tree of N elements (-1 denotes null), output the values of all existing nodes visited level by level from left to right.",
                "input_format": "First line: N. Second line: N integers (-1 for null).",
                "output_format": "Space-separated integers visited in level order.",
                "constraints": "1 <= N <= 10^4",
                "sample_input": "5\n3 9 20 -1 -1", "sample_output": "3 9 20", "sample_explanation": "Level 1: 3, Level 2: 9 20.",
                "tags": ["Tree", "BFS", "Binary Tree"],
                "test_cases": [
                    ("5\n3 9 20 -1 -1", "3 9 20", True),
                    ("7\n1 2 3 4 -1 -1 5", "1 2 3 4 5", True),
                    ("1\n42", "42", False),
                    ("4\n10 20 30 -1", "10 20 30", False),
                    ("7\n1 2 3 4 5 6 7", "1 2 3 4 5 6 7", False)
                ]
            },
            # 19. Number of Connected Components (Graphs)
            {
                "title": "Number of Connected Components", "slug": "number-of-connected-components", "difficulty": "medium", "topic": "Graphs",
                "desc": "You have a graph of `n` nodes labeled 0 to n - 1. Given integer `n` and an array of edges, return the number of connected components in the graph.",
                "input_format": "First line: n E (vertices and edges). Next E lines contain 'u v'.",
                "output_format": "Single integer representing component count.",
                "constraints": "1 <= n <= 2000, 0 <= E <= 5000",
                "sample_input": "5 3\n0 1\n1 2\n3 4", "sample_output": "2", "sample_explanation": "{0,1,2} and {3,4} form 2 components.",
                "tags": ["Graph", "BFS", "DFS", "Disjoint Set"],
                "test_cases": [
                    ("5 3\n0 1\n1 2\n3 4", "2", True),
                    ("5 2\n0 1\n1 2", "3", True),
                    ("3 0", "3", False),
                    ("4 3\n0 1\n1 2\n2 3", "1", False),
                    ("6 4\n0 1\n2 3\n4 5\n1 2", "2", False)
                ]
            },
            # 20. Coin Change Problem (Dynamic Programming)
            {
                "title": "Coin Change Problem", "slug": "coin-change-problem", "difficulty": "medium", "topic": "Dynamic Programming",
                "desc": "Given an integer array `coins` and an integer `amount`, return the fewest number of coins that you need to make up that amount. If that amount cannot be made up, return -1.",
                "input_format": "First line: N amount. Second line: N coin denominations.",
                "output_format": "Minimum number of coins, or -1.",
                "constraints": "1 <= N <= 12, 0 <= amount <= 10^4",
                "sample_input": "3 11\n1 2 5", "sample_output": "3", "sample_explanation": "11 = 5 + 5 + 1 (3 coins).",
                "tags": ["Dynamic Programming", "Knapsack"],
                "test_cases": [
                    ("3 11\n1 2 5", "3", True),
                    ("1 3\n2", "-1", True),
                    ("1 0\n1", "0", False),
                    ("3 6249\n186 419 83", "20", False),
                    ("2 7\n2 5", "2", False)
                ]
            },

            # ==========================================
            # 10 HARD PROBLEMS
            # ==========================================
            # 21. Trapping Rain Water (Arrays)
            {
                "title": "Trapping Rain Water", "slug": "trapping-rain-water", "difficulty": "hard", "topic": "Arrays",
                "desc": "Given `n` non-negative integers representing an elevation map where the width of each bar is 1, compute how much water it can trap after raining.",
                "input_format": "First line: N. Second line: N integers representing bar heights.",
                "output_format": "Total units of trapped water.",
                "constraints": "1 <= N <= 2 * 10^4, 0 <= height[i] <= 10^5",
                "sample_input": "12\n0 1 0 2 1 0 1 3 2 1 2 1", "sample_output": "6", "sample_explanation": "Elevation map traps 6 units of rainwater.",
                "tags": ["Array", "Two Pointers", "Monotonic Stack"],
                "test_cases": [
                    ("12\n0 1 0 2 1 0 1 3 2 1 2 1", "6", True),
                    ("6\n4 2 0 3 2 5", "9", True),
                    ("3\n3 0 3", "3", False),
                    ("4\n1 2 3 4", "0", False),
                    ("7\n5 1 2 1 3 1 4", "11", False)
                ]
            },
            # 22. Minimum Window Substring (Strings)
            {
                "title": "Minimum Window Substring", "slug": "minimum-window-substring", "difficulty": "hard", "topic": "Strings",
                "desc": "Given two strings `s` and `t`, return the minimum window substring of `s` such that every character in `t` (including duplicates) is included. If no such substring exists, return empty string.",
                "input_format": "First line: string s. Second line: string t.",
                "output_format": "The minimum window substring (or empty line if none).",
                "constraints": "1 <= |s|, |t| <= 10^5",
                "sample_input": "ADOBECODEBANC\nABC", "sample_output": "BANC", "sample_explanation": "'BANC' contains A, B, and C in length 4.",
                "tags": ["String", "Sliding Window", "Hash Table"],
                "test_cases": [
                    ("ADOBECODEBANC\nABC", "BANC", True),
                    ("a\na", "a", True),
                    ("a\naa", "", False),
                    ("ab\nb", "b", False),
                    ("timetopractice\ntoc", "toprac", False)
                ]
            },
            # 23. Median of Two Sorted Arrays (Searching)
            {
                "title": "Median of Two Sorted Arrays", "slug": "median-of-two-sorted-arrays", "difficulty": "hard", "topic": "Searching",
                "desc": "Given two sorted arrays `nums1` and `nums2` of size m and n respectively, return the median of the two sorted arrays with 1 decimal precision in O(log (m+n)) runtime.",
                "input_format": "First line: m n. Second line: m integers. Third line: n integers.",
                "output_format": "Median float formatted to 1 decimal place (e.g. 2.0).",
                "constraints": "0 <= m, n <= 1000, 1 <= m + n <= 2000",
                "sample_input": "2 1\n1 3\n2", "sample_output": "2.0", "sample_explanation": "Merged [1, 2, 3], median is 2.0.",
                "tags": ["Binary Search", "Divide and Conquer", "Array"],
                "test_cases": [
                    ("2 1\n1 3\n2", "2.0", True),
                    ("2 2\n1 2\n3 4", "2.5", True),
                    ("1 1\n0\n0", "0.0", False),
                    ("3 2\n1 2 5\n3 4", "3.0", False),
                    ("4 2\n2 4 6 8\n1 3", "3.5", False)
                ]
            },
            # 24. Merge K Sorted Lists (Sorting)
            {
                "title": "Merge K Sorted Lists", "slug": "merge-k-sorted-lists", "difficulty": "hard", "topic": "Sorting",
                "desc": "You are given an array of `k` linked lists, each linked list is sorted in ascending order. Merge all the linked lists into one sorted linked list and return it.",
                "input_format": "First line: K. Next K lines each start with length M followed by M sorted integers.",
                "output_format": "Space-separated merged sorted integers.",
                "constraints": "0 <= K <= 10^4, total elements <= 10^5",
                "sample_input": "3\n3 1 4 5\n3 1 3 4\n2 2 6", "sample_output": "1 1 2 3 4 4 5 6", "sample_explanation": "All 3 lists merged in sorted order.",
                "tags": ["Sorting", "Linked List", "Heap", "Divide and Conquer"],
                "test_cases": [
                    ("3\n3 1 4 5\n3 1 3 4\n2 2 6", "1 1 2 3 4 4 5 6", True),
                    ("1\n2 1 2", "1 2", True),
                    ("2\n2 1 5\n2 2 4", "1 2 4 5", False),
                    ("3\n1 1\n1 2\n1 3", "1 2 3", False),
                    ("4\n2 2 9\n2 1 8\n2 3 7\n2 4 6", "1 2 3 4 6 7 8 9", False)
                ]
            },
            # 25. Reverse Nodes in k-Group (Linked Lists)
            {
                "title": "Reverse Nodes in k-Group", "slug": "reverse-nodes-in-k-group", "difficulty": "hard", "topic": "Linked Lists",
                "desc": "Given the head of a linked list with N nodes, reverse the nodes of the list `k` at a time, and return the modified list. If remaining nodes are less than k, leave them as is.",
                "input_format": "First line: N k. Second line: N space-separated integers.",
                "output_format": "Space-separated modified linked list values.",
                "constraints": "1 <= k <= N <= 5000",
                "sample_input": "5 2\n1 2 3 4 5", "sample_output": "2 1 4 3 5", "sample_explanation": "Reversing groups of 2: [1,2]->[2,1], [3,4]->[4,3], [5] remains 5.",
                "tags": ["Linked List", "Recursion"],
                "test_cases": [
                    ("5 2\n1 2 3 4 5", "2 1 4 3 5", True),
                    ("5 3\n1 2 3 4 5", "3 2 1 4 5", True),
                    ("4 2\n1 2 3 4", "2 1 4 3", False),
                    ("6 3\n1 2 3 4 5 6", "3 2 1 6 5 4", False),
                    ("5 1\n1 2 3 4 5", "1 2 3 4 5", False)
                ]
            },
            # 26. Largest Rectangle in Histogram (Stacks)
            {
                "title": "Largest Rectangle in Histogram", "slug": "largest-rectangle-in-histogram", "difficulty": "hard", "topic": "Stacks",
                "desc": "Given an array of integers `heights` representing the histogram's bar height where the width of each bar is 1, return the area of the largest rectangle in the histogram in O(n) using a monotonic stack.",
                "input_format": "First line: N. Second line: N space-separated bar heights.",
                "output_format": "Maximum rectangular area.",
                "constraints": "1 <= N <= 10^5, 0 <= heights[i] <= 10^4",
                "sample_input": "6\n2 1 5 6 2 3", "sample_output": "10", "sample_explanation": "Bars [5, 6] of height 5 form a rectangle of area 5 * 2 = 10.",
                "tags": ["Stack", "Monotonic Stack", "Array"],
                "test_cases": [
                    ("6\n2 1 5 6 2 3", "10", True),
                    ("2\n2 4", "4", True),
                    ("1\n5", "5", False),
                    ("4\n1 1 1 1", "4", False),
                    ("5\n6 2 5 4 5", "12", False)
                ]
            },
            # 27. Shortest Path in Binary Matrix (Queues)
            {
                "title": "Shortest Path in Binary Matrix", "slug": "shortest-path-in-binary-matrix", "difficulty": "hard", "topic": "Queues",
                "desc": "Given an n x n binary matrix `grid`, return the length of the shortest clear path in the matrix from top-left (0,0) to bottom-right (n-1, n-1) using 8-directional BFS. 0 is clear, 1 is blocked. Return -1 if no path.",
                "input_format": "First line: n. Next n lines each have n space-separated 0s or 1s.",
                "output_format": "Shortest path length or -1.",
                "constraints": "1 <= n <= 100",
                "sample_input": "2\n0 1\n1 0", "sample_output": "2", "sample_explanation": "(0,0) -> (1,1) has length 2.",
                "tags": ["Queue", "BFS", "Matrix"],
                "test_cases": [
                    ("2\n0 1\n1 0", "2", True),
                    ("3\n0 0 0\n1 1 0\n1 1 0", "4", True),
                    ("3\n1 0 0\n1 1 0\n1 1 0", "-1", False),
                    ("1\n0", "1", False),
                    ("3\n0 1 0\n0 0 0\n0 1 0", "3", False)
                ]
            },
            # 28. Binary Tree Maximum Path Sum (Trees)
            {
                "title": "Binary Tree Maximum Path Sum", "slug": "binary-tree-maximum-path-sum", "difficulty": "hard", "topic": "Trees",
                "desc": "A path in a binary tree is a sequence of nodes where each pair of adjacent nodes has an edge. Given the level-order representation of a binary tree (-1001 for null), find the maximum path sum of any non-empty path.",
                "input_format": "First line: N. Second line: N space-separated integers (-1001 for null).",
                "output_format": "Maximum path sum integer.",
                "constraints": "1 <= N <= 3 * 10^4",
                "sample_input": "3\n1 2 3", "sample_output": "6", "sample_explanation": "Optimal path is 2 -> 1 -> 3 with sum 2 + 1 + 3 = 6.",
                "tags": ["Tree", "Binary Tree", "DFS", "Dynamic Programming"],
                "test_cases": [
                    ("3\n1 2 3", "6", True),
                    ("5\n-10 9 20 -1001 -1001 15 7", "42", True),
                    ("1\n-3", "-3", False),
                    ("3\n2 -1 -1", "2", False),
                    ("5\n5 4 8 -1001 -1001", "17", False)
                ]
            },
            # 29. Word Ladder Distance (Graphs)
            {
                "title": "Word Ladder Distance", "slug": "word-ladder-distance", "difficulty": "hard", "topic": "Graphs",
                "desc": "Given two words, beginWord and endWord, and a dictionary wordList of distinct words, return the number of words in the shortest transformation sequence from beginWord to endWord such that adjacent words differ by single character. Return 0 if no path.",
                "input_format": "First line: beginWord endWord. Second line: N. Next line: N space-separated dictionary words.",
                "output_format": "Integer representing sequence length, or 0.",
                "constraints": "1 <= |word| <= 10, 1 <= N <= 5000",
                "sample_input": "hit cog\n6\nhot dot dog lot log cog", "sample_output": "5", "sample_explanation": "'hit' -> 'hot' -> 'dot' -> 'dog' -> 'cog' (5 words).",
                "tags": ["Graph", "BFS", "Shortest Path"],
                "test_cases": [
                    ("hit cog\n6\nhot dot dog lot log cog", "5", True),
                    ("hit cog\n5\nhot dot dog lot log", "0", True),
                    ("a c\n2\na c", "2", False),
                    ("hot dog\n3\nhot dot dog", "3", False),
                    ("red tax\n5\nted tex red tax tad", "4", False)
                ]
            },
            # 30. Edit Distance (Dynamic Programming)
            {
                "title": "Edit Distance", "slug": "edit-distance", "difficulty": "hard", "topic": "Dynamic Programming",
                "desc": "Given two strings word1 and word2, return the minimum number of operations required to convert word1 to word2 (insert, delete, replace a character).",
                "input_format": "First line: word1. Second line: word2.",
                "output_format": "Minimum operations integer.",
                "constraints": "0 <= |word1|, |word2| <= 500",
                "sample_input": "horse\nros", "sample_output": "3", "sample_explanation": "horse -> rorse -> rose -> ros (3 operations).",
                "tags": ["Dynamic Programming", "String"],
                "test_cases": [
                    ("horse\nros", "3", True),
                    ("intention\nexecution", "5", True),
                    ("a\nb", "1", False),
                    ("abc\nabc", "0", False),
                    ("zoologico\ngeologia", "6", False)
                ]
            }
        ]

        print(f"Adding {len(raw_problems)} problems into the database...")
        for p_idx, p_data in enumerate(raw_problems, 1):
            c_code, cpp_code, java_code, py_code = get_starter_templates(p_data["title"], p_data["topic"])
            prob = Problem(
                title=p_data["title"],
                slug=p_data["slug"],
                description=p_data["desc"],
                difficulty=p_data["difficulty"],
                topic=p_data["topic"],
                input_format=p_data["input_format"],
                output_format=p_data["output_format"],
                constraints=p_data["constraints"],
                sample_input=p_data["sample_input"],
                sample_output=p_data["sample_output"],
                sample_explanation=p_data["sample_explanation"],
                starter_code_c=c_code,
                starter_code_cpp=cpp_code,
                starter_code_java=java_code,
                starter_code_python=py_code,
                time_limit=2.0,
                memory_limit=256,
                total_submissions=20 + p_idx * 4,
                accepted_submissions=12 + p_idx * 2,
                is_daily=(p_idx == 1),
                is_published=True
            )
            db.add(prob)
            db.commit()
            db.refresh(prob)

            # Add tags
            for tag_name in p_data["tags"]:
                tslug = tag_name.lower().replace(" ", "-")
                tag = db.query(Tag).filter(Tag.slug == tslug).first()
                if not tag:
                    tag = Tag(name=tag_name, slug=tslug)
                    db.add(tag)
                    db.commit()
                    db.refresh(tag)
                prob.tags.append(tag)

            # Add test cases (at least 2 samples, 3 hidden)
            for tc_idx, (tc_in, tc_out, is_sample) in enumerate(p_data["test_cases"], 1):
                tc = TestCase(
                    problem_id=prob.id,
                    input_data=tc_in,
                    expected_output=tc_out,
                    is_sample=is_sample,
                    explanation="Sample verification test" if is_sample else None,
                    order_num=tc_idx
                )
                db.add(tc)

            db.commit()

        print("Configuring Daily Challenge...")
        today_str = datetime.now(timezone.utc).strftime("%Y-%m-%d")
        first_prob = db.query(Problem).filter(Problem.slug == "two-sum").first()
        if first_prob:
            daily = DailyChallenge(
                challenge_date=today_str,
                problem_id=first_prob.id,
                bonus_xp=50
            )
            db.add(daily)
            db.commit()

        print("Seeding Contests...")
        now = datetime.now(timezone.utc)
        contest1 = Contest(
            title="CodeArena Weekly Contest #42",
            slug="codearena-weekly-42",
            description="Compete in 4 exciting algorithmic challenges against developers worldwide. Timed submissions with penalty scoring.",
            start_time=now - timedelta(hours=1),
            end_time=now + timedelta(hours=23),
            duration_minutes=120,
            is_active=True,
            created_by=admin_user.id
        )
        contest2 = Contest(
            title="Biweekly Beginner Sprint #18",
            slug="biweekly-beginner-sprint-18",
            description="Perfect for newcomers! Practice Arrays, Strings, and Stacks with real-time feedback.",
            start_time=now + timedelta(days=2),
            end_time=now + timedelta(days=2, hours=3),
            duration_minutes=90,
            is_active=True,
            created_by=admin_user.id
        )
        db.add_all([contest1, contest2])
        db.commit()

        # Add problems to Contest 1
        p_ids = [p.id for p in db.query(Problem).limit(4).all()]
        for idx, pid in enumerate(p_ids, 1):
            cp = ContestProblem(
                contest_id=contest1.id,
                problem_id=pid,
                points=100 * idx,
                order_num=idx
            )
            db.add(cp)
        db.commit()

        print("Database seeded successfully with 30 production problems (10 Easy, 10 Medium, 10 Hard)!")

    except Exception as e:
        db.rollback()
        print(f"Error seeding database: {e}")
        raise e
    finally:
        db.close()

if __name__ == "__main__":
    seed_database()
