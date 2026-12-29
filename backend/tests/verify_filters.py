import urllib.request
import urllib.parse
import json

base_url = "http://localhost:8000/api/problems"

cases = [
    ("All problems", {}),
    ("Difficulty: Easy", {"difficulty": "easy"}),
    ("Difficulty: Medium", {"difficulty": "medium"}),
    ("Difficulty: Hard", {"difficulty": "hard"}),
    ("Topic: Arrays", {"topic": "arrays"}),
    ("Topic: Dynamic Programming", {"topic": "dynamic programming"}),
    ("Search: 1 (ID)", {"search": "1"}),
    ("Search: reverse", {"search": "reverse"}),
    ("Search: water", {"search": "water"}),
    ("Search: binary", {"search": "binary"}),
    ("Combo: Arrays + Medium", {"topic": "arrays", "difficulty": "medium"}),
]

print(f"{'Filter Test':<28} | {'Total':<6} | {'Sample Titles'}")
print("-" * 75)
for label, params in cases:
    url = base_url + ("?" + urllib.parse.urlencode(params) if params else "")
    req = urllib.request.urlopen(url)
    data = json.loads(req.read().decode("utf-8"))
    titles = [p["title"] for p in data["problems"]]
    print(f"{label:<28} | {data['total']:<6} | {titles[:2]}")
