"""Reproduce lurq's 25-task HumanEval study with Python 3.9+.

Download the unmodified dataset from https://github.com/openai/human-eval
(data/HumanEval.jsonl.gz, MIT, copyright OpenAI). Then run

    python3 humaneval-study.py HumanEval.jsonl.gz > run1.json
    python3 humaneval-study.py HumanEval.jsonl.gz > run2.json
    diff run1.json run2.json

Compare either JSON array with results.cases in the downloaded study report.
The script verifies the compressed file hash before parsing it. It never runs
downloaded code. It reads literal test pairs and runs only the programs below.

Each program has a control and one deliberately faulty variant. The extra
case illustrates the fault by construction. Results describe these specific
programs and checks. They don't estimate model performance, detection rates,
or the prevalence of bugs. No model, agent or audit service is invoked.
"""
import ast
from collections import Counter
import gzip
import hashlib
from itertools import accumulate, combinations
import json
import math
from pathlib import Path
import sys

SOURCE = 'b796127e635a67f93fb35c04f4cb03cf06f38c8072ee7cee8833d7bee06979ef'


def literal_cases(task):
    tree = ast.parse(task['test'])
    check = next(f for f in tree.body if isinstance(f, ast.FunctionDef) and f.name == 'check')
    tests = []
    for statement in check.body:
        if not isinstance(statement, ast.Assert):
            return []
        expr = statement.test
        if not (isinstance(expr, ast.Compare) and len(expr.ops) == 1
                and isinstance(expr.ops[0], ast.Eq)):
            return []
        call = expr.left
        if not (isinstance(call, ast.Call) and isinstance(call.func, ast.Name)
                and call.func.id == 'candidate' and not call.keywords):
            return []
        try:
            tests.append(([ast.literal_eval(a) for a in call.args],
                          ast.literal_eval(expr.comparators[0])))
        except (TypeError, ValueError):
            return []
    return tests


def close(values, gap, *, bug):
    distances = (abs(a - b) for a, b in combinations(values, 2))
    return any(d <= gap if bug else d < gap for d in distances)


def groups(text, *, bug):
    if bug:
        return text.split()
    level, start, output = 0, 0, []
    text = text.replace(' ', '')
    for i, char in enumerate(text):
        level += 1 if char == '(' else -1
        if level == 0:
            output.append(text[start:i + 1])
            start = i + 1
    return output


def negative(values, *, bug):
    return sum(values) < 0 if bug else any(n < 0 for n in accumulate(values))


def interleave(values, sep, *, bug):
    output = []
    for n in values:
        if output and (sep or not bug):
            output.append(sep)
        output.append(n)
    return output


def nesting(text, *, bug):
    depths = []
    for s in text.split():
        levels = accumulate(1 if ch == '(' else -1 for ch in s)
        depths.append(s.count('(') if bug else max(levels))
    return depths


def contains(values, part, *, bug):
    if bug:
        return [s for s in values if part.lower() in s.lower()]
    return [s for s in values if part in s]


def peaks(values, *, bug):
    return [max(values[:i + 1] + ([0] if bug else [])) for i in range(len(values))]


def palindrome(text, *, bug):
    for i in range(len(text) + 1):
        suffix = text[i:]
        if suffix == suffix[::-1] and (not bug or len(suffix) % 2 == 1):
            return text + text[:i][::-1]
    return ''


def xor(a, b, *, bug):
    return ''.join(str(int(x == '1' or y == '1') if bug else int(x != y))
                   for x, y in zip(a, b))


def longest(values, *, bug):
    return max(reversed(values) if bug else values, key=len, default=None)


def gcd(a, b, *, bug):
    if bug and a == b:
        return 1
    return math.gcd(a, b)


def prefixes(text, *, bug):
    return [text[:i] for i in range(1, len(text) + (0 if bug else 1))]


def sequence(n, *, bug):
    values = [str(i) for i in range(n + 1)]
    return ' '.join(sorted(values) if bug else values)


def music(text, *, bug):
    beats = {'o': 4, 'o|': 2, '.|': 1}
    return [beats['o' if bug and token.startswith('o') else token] for token in text.split()]


def occurrences(s, part, *, bug):
    if bug:
        return s.count(part)
    return sum(s.startswith(part, i) for i in range(len(s)))


def sort_words(text, *, bug):
    order = 'zero one two three four five six seven eight nine'.split()
    words = text.split()
    return ' '.join(sorted(set(words) if bug else words, key=order.index))


def nearest(values, *, bug):
    pairs = list(combinations(sorted(values), 2))
    if bug:
        pairs = [p for p in pairs if p[0] != p[1]] or pairs
    return min(pairs, key=lambda p: p[1] - p[0])


def scale(values, *, bug):
    low, high = min(values), max(values)
    if bug:
        low = min(0, low)
    return [(x - low) / (high - low) for x in values]


def integers(values, *, bug):
    return [n for n in values if isinstance(n, int) and (not bug or n)]


def length(text, *, bug):
    return len(text.strip() if bug else text)


def divisor(n, *, bug):
    return next((d for d in range(n // 2, 1, -1) if n % d == 0), 0 if bug else 1)


def unique(values, *, bug):
    counts = Counter(values)
    return [n for n in (sorted(values) if bug else values) if counts[n] == 1]


def flip(text, *, bug):
    return ''.join(ch.swapcase() for ch in text if not bug or ch.isalpha())


def join(values, *, bug):
    return ''.join(s.strip() if bug else s for s in values)


def starts(values, part, *, bug):
    return [s for s in values if (part in s if bug else s.startswith(part))]


# Task ID, two variants of a solution, title, explanation, extra inputs, expected output.
PROBES = [
    (0, close, 'Compare two numbers', 'The gap must be less than 2. The solution also accepts a gap of exactly 2.', [[3, 5], 2], False),
    (1, groups, 'Separate parentheses', 'The solution splits on spaces. It misses the boundary between two adjacent groups.', ['()()'], ['()', '()']),
    (3, negative, 'Detect a negative balance', 'The balance drops below zero and recovers. The solution checks only the final balance.', [[-2, 5]], True),
    (5, interleave, 'Insert a separator', 'The solution treats zero as an empty value and leaves it out between the two numbers.', [[1, 2], 0], [1, 0, 2]),
    (6, nesting, 'Measure nesting depth', 'The solution counts all three opening brackets, even though only two are open at once.', ['(()())'], [2]),
    (7, contains, 'Match a substring', 'The search should match the exact letters. The solution treats uppercase and lowercase as identical.', [['AI', 'ai'], 'ai'], ['ai']),
    (9, peaks, 'Track the running maximum', 'The code starts at zero. Give it only negative numbers and it reports a high of zero, a value it never saw.', [[-5, -2, -8]], [-5, -2, -2]),
    (10, palindrome, 'Complete a palindrome', 'The solution looks for a single middle letter. It adds letters even when the word already reads the same backwards.', ['noon'], 'noon'),
    (11, xor, 'Compare binary strings', 'Each output bit should be 1 only when the two bits differ. The solution returns 1 when both are 1.', ['1', '1'], '0'),
    (12, longest, 'Find the longest word', 'When two words tie for the longest, the solution picks the last one. The task asks for the first.', [['red', 'sky']], 'red'),
    (13, gcd, 'Find the greatest common divisor', 'For two equal numbers, the solution returns 1. The greatest common divisor of 6 and 6 is 6.', [6, 6], 6),
    (14, prefixes, 'List every prefix', 'The solution stops one letter early. The complete word should also appear in the list.', ['ab'], ['a', 'ab']),
    (15, sequence, 'Count up from zero', 'The solution sorts numbers as text. That puts 10 between 1 and 2.', [10], '0 1 2 3 4 5 6 7 8 9 10'),
    (17, music, 'Count musical beats', 'The solution reads only the first symbol. It gives a half note the same four beats as a whole note.', ['o|'], [2]),
    (18, occurrences, 'Count overlapping matches', 'The solution skips past each match. It misses the second pair of letters because the pairs share the middle letter.', ['aaa', 'aa'], 2),
    (19, sort_words, 'Sort numbers written as words', 'The solution drops repeated words before sorting. Both copies of the number should remain.', ['two two'], 'two two'),
    (20, nearest, 'Find the closest pair', 'The solution skips identical values. Two equal numbers have the smallest possible gap.', [[2, 2, 7]], (2, 2)),
    (21, scale, 'Scale numbers from 0 to 1', 'For positive inputs, the solution assumes the range starts at zero. It should map the smallest input to zero.', [[1, 2]], [0.0, 1.0]),
    (22, integers, 'Keep only integers', 'The solution drops zero along with nonnumeric values. Zero is an integer and should stay in the list.', [[0, 'a', 1]], [0, 1]),
    (23, length, 'Count characters', 'The solution trims spaces before counting. The space at each end counts as a character too.', [' a '], 3),
    (24, divisor, 'Find the largest proper divisor', 'The solution returns zero for a prime number. Its only positive divisor smaller than itself is 1.', [7], 1),
    (26, unique, 'Remove repeated numbers', 'The solution sorts the remaining numbers. The task requires them to stay in their original order.', [[3, 1, 2, 2]], [3, 1]),
    (27, flip, 'Switch letter case', 'The solution drops digits while switching between uppercase and lowercase. Digits should stay in place.', ['a1'], 'A1'),
    (28, join, 'Join strings', 'The solution strips spaces from each piece before joining them. Two separate words become one.', [['ice ', 'tea']], 'ice tea'),
    (29, starts, 'Match a prefix', 'The solution accepts a match anywhere in a word. The letters must appear at the start.', [['cat', 'at'], 'at'], ['at']),
]


def study(path):
    source = Path(path).read_bytes()
    if hashlib.sha256(source).hexdigest() != SOURCE:
        raise ValueError('Expected the pinned HumanEval.jsonl.gz file')
    tasks = [json.loads(line) for line in gzip.decompress(source).splitlines()]
    tasks.sort(key=lambda t: int(t['task_id'].split('/')[1]))
    selected = [(t, tests) for t in tasks if (tests := literal_cases(t))][:25]
    if len(selected) != len(PROBES):
        raise ValueError('Unexpected task count')
    for (task, tests), (number, solution, title, note, inputs, expected) in zip(selected, PROBES):
        if task['task_id'] != 'HumanEval/' + str(number):
            raise ValueError('Unexpected task order')
        for args, answer in tests + [(inputs, expected)]:
            if solution(*args, bug=False) != answer:
                raise ValueError('Control failed on task ' + str(number))
        actual = solution(*inputs, bug=True)
        if actual == expected:
            raise ValueError('Extra case did not expose bug on task ' + str(number))
        passed = sum(solution(*args, bug=True) == answer for args, answer in tests)
        yield dict(id=number, title=title, note=note, input=', '.join(map(repr, inputs)),
                   expected=repr(expected), actual=repr(actual), passed=passed,
                   total=len(tests), original=int(passed == len(tests)),
                   revised=int(passed + (actual == expected) == len(tests) + 1))


if __name__ == '__main__':
    print(json.dumps(list(study(sys.argv[1])), indent=2))
