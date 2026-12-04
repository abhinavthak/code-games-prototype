// All sample content. Each track has units; each unit has lessons; each lesson has exercises.
// Exercise types:
//   grid   – guide the robot with blocks. start [x, y, dir] (dir 0 up, 1 right, 2 down, 3 left), goal [x, y]
//   slot   – tap word tiles to fill the blanks {0}, {1}… in the code
//   choice – pick one answer
//   order  – tap lines to put the code in the right order

const TRACKS = {
  python:     { name: 'Python',     who: 'Data, AI and interviews',  sub: 'The most popular first language', color: '#2fa4ff', icon: 'code' },
  javascript: { name: 'JavaScript', who: 'Web and full stack',       sub: 'Build websites and web apps',     color: '#e2a300', icon: 'code' },
  java:       { name: 'Java',       who: 'Backend and Android',      sub: 'Big in enterprise hiring',        color: '#ff4b6e', icon: 'code' },
  cpp:        { name: 'C++',        who: 'DSA and competitive coding', sub: 'Fast, and loved in DSA rounds',  color: '#7c5cff', icon: 'code' },
};
const LANGS = Object.keys(TRACKS);

const UNIT_COLORS = [['#7c5cff', '#5b3ce0'], ['#2bc46b', '#1f9f55'], ['#ff8a1f', '#d96d06'], ['#2fa4ff', '#1782d6']];

const UNITS = {
  python: [
    { title: 'Arrays', desc: 'Lists, indexes and references', lessons: [
      { title: 'Indexing', ex: [
        { type: 'choice', say: 'sort() changes the list in place.', code: ['nums = [3, 1, 2]', 'nums.sort()', 'print(nums[-1])'], options: ['3', '2', '1', 'IndexError'], answer: '3' },
        { type: 'slot', say: 'Fill the gaps so it returns the largest number.', code: ['def biggest(nums):', '    best = nums[0]', '    for n in nums:', '        if n {0} best:', '            best = n', '    return {1}'], answers: ['>', 'best'], keys: ['>', '<', 'best', 'n'], output: 'biggest([4, 9, 2]) → 9', alt: 'return max(nums)' },
        { type: 'choice', say: 'Careful: b is not a copy.', code: ['a = [1, 2, 3]', 'b = a', 'b.append(4)', 'print(len(a))'], options: ['3', '4', 'Error', 'None'], answer: '4' },
      ]},
      { title: 'Hashing', ex: [
        { type: 'slot', say: 'Two sum in one pass.', code: ['seen = {}', 'for i, x in enumerate(nums):', '    if target - x {0} seen:', '        return [seen[target - x], i]', '    seen[{1}] = i'], answers: ['in', 'x'], keys: ['in', 'not in', 'x', 'i'], output: 'nums=[2, 7, 11], target=9 → [0, 1]' },
        { type: 'order', say: 'Return the first duplicate.', lines: ['seen = set()', 'for x in nums:', '    if x in seen:', '        return x', '    seen.add(x)'] },
      ]},
    ]},
    { title: 'Strings', desc: 'Slicing, counting and anagrams', lessons: [
      { title: 'Slicing', ex: [
        { type: 'choice', say: 'Is it a palindrome?', code: ['s = "racecar"', 'print(s == s[::-1])'], options: ['True', 'False', 'racecar', 'TypeError'], answer: 'True' },
        { type: 'choice', say: 'Which characters does the slice take?', code: ['s = "hello"', 'print(s[1:3])'], options: ['el', 'he', 'ell', 'lo'], answer: 'el' },
        { type: 'slot', say: 'Count the vowels.', code: ['count = 0', 'for ch in word:', '    if ch {0} "aeiou":', '        count += 1'], answers: ['in'], keys: ['in', '==', 'not', 'is'], output: 'word="python" → 1', alt: 'count = sum(ch in "aeiou" for ch in word)' },
      ]},
      { title: 'Anagrams', ex: [
        { type: 'slot', say: 'Two words are anagrams if their sorted letters match.', code: ['def is_anagram(a, b):', '    return {0}(a) == {1}(b)'], answers: ['sorted', 'sorted'], keys: ['sorted', 'len', 'sorted', 'set'], output: 'is_anagram("listen", "silent") → True' },
        { type: 'order', say: 'Reverse the words in a sentence.', lines: ['words = s.split()', 'words.reverse()', 'return " ".join(words)'] },
      ]},
    ]},
    { title: 'Complexity', desc: 'Big-O for interviews', lessons: [
      { title: 'Big-O basics', ex: [
        { type: 'choice', say: 'Two nested loops over n…', q: 'What is the time complexity?', code: ['for i in range(n):', '    for j in range(n):', '        total += 1'], options: ['O(n)', 'O(n²)', 'O(log n)', 'O(1)'], answer: 'O(n²)' },
        { type: 'choice', say: 'The search space halves each step.', q: 'What is the time complexity?', code: ['while lo <= hi:', '    mid = (lo + hi) // 2', '    if a[mid] < t: lo = mid + 1', '    else: hi = mid - 1'], options: ['O(n)', 'O(n log n)', 'O(log n)', 'O(1)'], answer: 'O(log n)' },
        { type: 'choice', say: 'Dictionary lookups are fast.', q: 'Average time for a dict lookup?', code: ['d = {"a": 1}', 'd["a"]'], options: ['O(1)', 'O(n)', 'O(log n)', 'O(n²)'], answer: 'O(1)' },
      ]},
    ]},
  ],
};

// Beginner question bank used by the module quizzes in Courses
const COURSE_QUIZ = [
    { title: 'Variables', desc: 'Store values and print them', lessons: [
      { title: 'Store a value', ex: [
        { type: 'slot', say: 'Store your age, then print it.', code: ['age = {0}', 'print({1})'], answers: ['18', 'age'], keys: ['18', 'age', '"age"', 'print'], output: '18' },
        { type: 'choice', say: 'Trace it one line at a time.', code: ['x = 5', 'x = x + 2', 'print(x)'], options: ['5', '7', '52', 'x + 2'], answer: '7' },
        { type: 'order', say: 'Greet Riya by name.', lines: ['name = "Riya"', 'greeting = "Hi " + name', 'print(greeting)'], output: 'Hi Riya' },
      ]},
      { title: 'Strings', ex: [
        { type: 'slot', say: 'Print the full name with a space.', code: ['first = "Riya"', 'last = "Shah"', 'full = first + {0} + last', 'print({1})'], answers: ['" "', 'full'], keys: ['" "', 'full', 'first', '"full"'], output: 'Riya Shah' },
        { type: 'choice', say: 'How long is the word?', code: ['word = "code"', 'print(len(word))'], options: ['3', '4', '5', 'code'], answer: '4' },
      ]},
    ]},
    { title: 'Loops', desc: 'Repeat things without repeating code', lessons: [
      { title: 'Loop a list', ex: [
        { type: 'slot', say: 'Print every fruit in the basket.', code: ['basket = ["apple", "kiwi"]', 'for fruit in {0}:', '    print({1})'], answers: ['basket', 'fruit'], keys: ['basket', 'fruit', '"fruit"', 'range'], output: 'apple\nkiwi' },
        { type: 'choice', say: 'How many times is "hi" printed?', q: 'How many lines are printed?', code: ['for i in range(3):', '    print("hi")'], options: ['2', '3', '4', '0'], answer: '3' },
        { type: 'order', say: 'Print 1 then 2.', lines: ['for n in [1, 2]:', '    print(n)'], output: '1\n2' },
      ]},
      { title: 'Counting', ex: [
        { type: 'slot', say: 'Print 0, 1 and 2.', code: ['for i in {0}({1}):', '    print(i)'], answers: ['range', '3'], keys: ['range', 'len', '2', '3'], output: '0\n1\n2' },
        { type: 'slot', say: 'Add up all the numbers.', code: ['nums = [4, 5, 6]', 'total = {0}', 'for n in nums:', '    total {1} n', 'print(total)'], answers: ['0', '+='], keys: ['0', '1', '+=', '='], output: '15', alt: 'print(sum(nums))' },
        { type: 'order', say: 'Build the sum program.', lines: ['total = 0', 'for n in nums:', '    total += n', 'print(total)'] },
      ]},
    ]},
    { title: 'Conditions', desc: 'Make decisions in code', lessons: [
      { title: 'If', ex: [
        { type: 'slot', say: 'Print "pass" when the score is 40 or more.', code: ['score = 55', '{0} score {1} 40:', '    print("pass")'], answers: ['if', '>='], keys: ['if', 'for', '>=', '<'], output: 'pass' },
        { type: 'choice', say: 'Adult or teen?', code: ['age = 15', 'if age >= 18:', '    print("adult")', 'else:', '    print("teen")'], options: ['adult', 'teen', 'Nothing', 'Error'], answer: 'teen' },
      ]},
      { title: 'Elif', ex: [
        { type: 'slot', say: 'Add a second check for grade B.', code: ['marks = 72', 'if marks >= 80:', '    print("A")', '{0} marks >= 60:', '    print("B")'], answers: ['elif'], keys: ['elif', 'else', 'if', 'for'], output: 'B' },
        { type: 'order', say: 'Check if x is positive.', lines: ['if x > 0:', '    print("positive")', 'else:', '    print("not positive")'] },
      ]},
    ]},
].flatMap(u => u.lessons.flatMap(l => l.ex)).filter(e => e.type === 'choice' || e.type === 'slot');


const BOTS = {
  easy:   { name: 'Blip',   level: 'Easy',   bio: 'A sleepy slime. Takes its time.',      color: '#2bc46b', delta: -200, t: [38, 60], miss: 0.35 },
  medium: { name: 'Glitch', level: 'Medium', bio: 'One eye, zero chill.',                 color: '#ff8a1f', delta: 0,    t: [24, 40], miss: 0.2 },
  hard:   { name: 'Crash',  level: 'Hard',   bio: 'Fast, spiky and hates losing.',        color: '#ff4b6e', delta: 150,  t: [15, 26], miss: 0.12 },
  expert: { name: 'Kernel', level: 'Expert', bio: 'The boss of all bugs.',                color: '#4b3fa8', delta: 300,  t: [9, 16],  miss: 0.06 },
};
Object.keys(BOTS).forEach(k => { BOTS[k].kind = k; });
const TRACK_BOTS = Object.fromEntries(LANGS.map(l => [l, ['medium', 'hard', 'expert']]));

const LEAGUE = [['Aarav K', 420], ['Diya M', 365], ['Kabir S', 310], ['Ananya R', 284], ['Vihaan P', 240], ['Ishita G', 198], ['Arjun T', 176], ['Meera N', 150], ['Rohan D', 122], ['Saanvi B', 95], ['Kunal V', 64], ['Tara J', 30]];
const AV_COLORS = ['#ff8a1f', '#2bc46b', '#2fa4ff', '#ff4b6e', '#7c5cff', '#e2a300'];

// Matchmaking settings for the prototype.
// disguisedBots: Quick match pairs you with a bot that is presented as a ranked human opponent.
// Set to false to go back to the honest flow (15 s search, then a labelled bot offer).
const MATCH = { disguisedBots: true, findAfter: [4, 9] };
const PLAYERS = [['Aarav Shah', 'Pune'], ['Diya Kapoor', 'Delhi'], ['Kabir Mehta', 'Mumbai'], ['Ananya Rao', 'Bengaluru'], ['Vihaan Patel', 'Ahmedabad'], ['Ishita Gupta', 'Jaipur'], ['Arjun Thakur', 'Chandigarh'], ['Meera Nair', 'Kochi'], ['Rohan Das', 'Kolkata'], ['Saanvi Bose', 'Hyderabad'], ['Kunal Verma', 'Lucknow'], ['Zoya Farooqui', 'Bhopal'], ['Neel Agarwal', 'Indore'], ['Riddhi Chawla', 'Noida']];

// ---------- Bug Hunt: find the line with the bug, then pick the fix ----------
// bug = index of the buggy line, fix = the corrected line, opts = wrong fixes, plain = block code (no syntax colours)
const BUGS = {
  python: [
    { say: 'is_even should return True for even numbers.', code: ['def is_even(n):', '    return n % 2 == 1'], bug: 1, fix: '    return n % 2 == 0', opts: ['    return n / 2 == 0', '    return n % 2'], why: 'Even numbers leave a remainder of 0.' },
    { say: 'Binary search setup.', code: ['def find(nums, t):', '    lo, hi = 0, len(nums)', '    while lo <= hi:', '        mid = (lo + hi) // 2'], bug: 1, fix: '    lo, hi = 0, len(nums) - 1', opts: ['    lo, hi = 1, len(nums)', '    lo, hi = 0, len(nums) + 1'], why: 'With hi = len(nums), mid can point past the end.' },
    { say: 'Factorial with recursion.', code: ['def fact(n):', '    if n == 0:', '        return 0', '    return n * fact(n - 1)'], bug: 2, fix: '        return 1', opts: ['        return n', '        return fact(0)'], why: 'The base case must be 1, or every result becomes 0.' },
    { say: 'Reverse a string.', code: ['def reverse(s):', '    return s[::1]'], bug: 1, fix: '    return s[::-1]', opts: ['    return s[-1]', '    return s.reverse()'], why: 'A step of -1 walks backwards. Strings have no .reverse().' },
    { say: 'Count how often each word appears.', code: ['count = {}', 'for w in words:', '    count[w] += 1'], bug: 2, fix: '    count[w] = count.get(w, 0) + 1', opts: ['    count[w] = 1', '    count += w'], why: 'The first time, count[w] does not exist yet, so += raises KeyError.' },
    { say: 'Check that the list is sorted.', code: ['for i in range(len(nums)):', '    if nums[i] > nums[i + 1]:', '        print("not sorted")'], bug: 0, fix: 'for i in range(len(nums) - 1):', opts: ['for i in range(len(nums) + 1):', 'for i in nums:'], why: 'On the last item, nums[i + 1] goes past the end.' },
  ],
};

// ---------- Swipe Rush: true or false? [statement, answer, why] ----------
const SWIPE = {
  python: [
    ['dict lookup is O(1) on average', true, 'Hash tables give constant-time lookups.'],
    ['sorted() runs in O(n log n)', true, 'Timsort is O(n log n).'],
    ['list.append() is O(n)', false, 'Appending is amortised O(1).'],
    ['x in a_list is O(1)', false, 'It scans the list: O(n).'],
    ['x in a_set is O(1) on average', true, 'Sets are hash-based.'],
    ['Two nested loops over n items is O(n²)', true, 'n × n iterations.'],
    ['Binary search works on unsorted lists', false, 'It needs sorted input.'],
    ['A stack is last-in, first-out', true, 'LIFO, like a pile of plates.'],
    ['A queue is last-in, first-out', false, 'A queue is first-in, first-out.'],
    ['BFS uses a queue', true, 'It explores level by level.'],
    ['[1, 2, 3][::-1] == [3, 2, 1]', true, 'A step of -1 reverses.'],
    ['len({1, 2, 2, 3}) == 4', false, 'Sets drop duplicates: 3 items.'],
    ['"".join(["a", "b"]) == "ab"', true, 'join() glues the pieces.'],
    ['Python strings are mutable', false, 'Strings are immutable.'],
    ['A dict can hold two equal keys', false, 'Keys are unique.'],
    ['O(2n) simplifies to O(n)', true, 'Constants are dropped in Big-O.'],
    ['Recursion without a base case runs forever', true, 'In Python it ends in RecursionError.'],
    ['Merge sort is O(n²) in the worst case', false, 'Merge sort is always O(n log n).'],
  ],
};

// ---------- Boss battles: one monster guards the end of each unit ----------
const BOSS_FOR = Object.fromEntries(LANGS.map(l => [l, ['medium', 'hard', 'expert']]));

// mix a few bug exercises into the regular lessons
(function addBugsToLessons() {
  const add = (track, ui, li, bug) => UNITS[track][ui].lessons[li].ex.push({ type: 'bug', ...bug });
  add('python', 0, 0, BUGS.python[0]);
  add('python', 1, 0, BUGS.python[3]);
  add('python', 2, 0, BUGS.python[2]);
})();

// ---------- Learner lifecycle stages (drives the personalised Home feed and notifications) ----------
const STAGES = {
  new:     { name: 'Exploring', long: 'Not an upGrad learner yet', icon: 'spark' },
  learner: { name: 'Current learner', long: 'Enrolled in an upGrad program', icon: 'book' },
  alumni:  { name: 'Alumni', long: 'Completed an upGrad program', icon: 'trophy' },
};
// Sample enrolled program shown to current learners (placeholder, not a real enrolment)
const SAMPLE_COURSE = { name: 'PG Certificate in Software Development', module: 'Module 4 · Data Structures', pct: 62, due: 'Assignment 3 due Friday' };

// upGrad's official social channels (links taken from the upgrad.com footer)
const UPGRAD_SOCIAL = {
  youtubeChannel: 'UCO3pT4ZI8x2RVqYWxxcrZsw',
  links: [
    ['YouTube', 'https://www.youtube.com/channel/UCO3pT4ZI8x2RVqYWxxcrZsw', '#ff0033'],
    ['LinkedIn', 'https://www.linkedin.com/company/ueducation', '#0a66c2'],
    ['X', 'https://x.com/UpGrad_Edu', '#111111'],
    ['Facebook', 'https://www.facebook.com/UpGradGlobal/', '#1877f2'],
  ],
};

// ---------- Jobs: open roles plus bespoke roles unlocked by rank (all sample, fictional companies) ----------
const JOBS = [
  { role: 'Python Developer Intern', co: 'Kirana Cloud', loc: 'Bengaluru · Hybrid', pay: '₹30k / month', skills: ['Python', 'Loops', 'APIs'], tier: 'open' },
  { role: 'Junior QA Engineer', co: 'ShipFast Logistics', loc: 'Pune · On-site', pay: '₹4–6 LPA', skills: ['Debugging', 'Python'], tier: 'open' },
  { role: 'Backend Engineer (SDE-1)', co: 'PayNest', loc: 'Bengaluru · Hybrid', pay: '₹12–16 LPA', skills: ['Python', 'Hashing', 'Big-O'], tier: 'exclusive' },
  { role: 'Data Engineer', co: 'Finlytics', loc: 'Gurugram · Remote', pay: '₹14–18 LPA', skills: ['Python', 'SQL', 'Arrays'], tier: 'exclusive' },
  { role: 'Software Engineer, Platform', co: 'MedLoop Health', loc: 'Hyderabad · Hybrid', pay: '₹15–20 LPA', skills: ['Strings', 'Complexity'], tier: 'exclusive' },
  { role: 'Senior Developer (alumni referral)', co: 'Orbit Retail', loc: 'Mumbai · Hybrid', pay: '₹22–28 LPA', skills: ['Python', 'System design'], tier: 'alumni' },
];
JOBS.push(
  { role: 'Frontend Developer (React)', co: 'Kirana Cloud', loc: 'Bengaluru · Hybrid', pay: '₹8–12 LPA', skills: ['JavaScript', 'React'], tier: 'open', langs: ['javascript'] },
  { role: 'Full Stack Engineer', co: 'PayNest', loc: 'Bengaluru · Hybrid', pay: '₹14–20 LPA', skills: ['JavaScript', 'Node.js'], tier: 'exclusive', langs: ['javascript'] },
  { role: 'Java Backend Developer', co: 'Finlytics', loc: 'Gurugram · Hybrid', pay: '₹6–9 LPA', skills: ['Java', 'Spring'], tier: 'open', langs: ['java'] },
  { role: 'SDE-1 (Java)', co: 'ShipFast Logistics', loc: 'Pune · On-site', pay: '₹13–18 LPA', skills: ['Java', 'DSA'], tier: 'exclusive', langs: ['java'] },
  { role: 'C++ Developer', co: 'MedLoop Health', loc: 'Hyderabad · Hybrid', pay: '₹7–10 LPA', skills: ['C++', 'STL'], tier: 'open', langs: ['cpp'] },
  { role: 'SDE-1 (DSA heavy)', co: 'Orbit Retail', loc: 'Mumbai · Hybrid', pay: '₹15–22 LPA', skills: ['C++', 'Algorithms'], tier: 'exclusive', langs: ['cpp'] },
);
const RANK_GOAL = 10; // top 10% unlocks bespoke roles

// ---------- AI mock interview: questions with rubric points (feedback is rule-based in this prototype) ----------
const INTERVIEW = {
  pro: [
    { q: 'Tell me about a project you are proud of. What was your role and the impact?', keys: ['built', 'team', 'impact', 'users', 'learned', 'result'] },
    { q: 'What is the difference between a list and a set in Python, and when would you use each?', keys: ['order', 'duplicate', 'unique', 'hash', 'lookup', 'index'] },
    { q: 'How would you find duplicates in a list of a million numbers?', keys: ['set', 'hash', 'o(n)', 'dictionary', 'sort', 'memory'] },
    { q: 'What is the time complexity of binary search, and why?', keys: ['log', 'half', 'sorted', 'divide', 'o(log n)'] },
    { q: 'Why do you want this role?', keys: ['learn', 'grow', 'impact', 'team', 'skills', 'product'] },
  ],
};

// ---------- Courses (sample catalogue; opens fully inside the app) ----------
// item types: video (min = minutes), read (points = key ideas), quiz (n = questions), assign (due, brief)
const COURSES = [
  { id: 'swdev', name: 'PG Certificate in Software Development', dur: '9 months', mode: 'Online · live classes on weekends', color: '#7c5cff', price: 'Paid program', tag: 'Your program',
    about: 'Go from programming basics to building and shipping real software, with mentors, live classes and a capstone project.',
    modules: [
      { t: 'Python foundations', items: [
        { type: 'video', t: 'Welcome to the program', min: 6 },
        { type: 'video', t: 'Variables and data types', min: 14 },
        { type: 'read', t: 'How to write clean Python', min: 5, points: ['Use clear, descriptive names: total_price, not tp.', 'Keep functions short and focused on one job.', 'Follow PEP 8: 4-space indents, snake_case names.', 'Comment the why, not the what.'] },
        { type: 'quiz', t: 'Foundations quiz', n: 3 },
      ]},
      { t: 'Control flow', items: [
        { type: 'video', t: 'Conditions with if / elif / else', min: 12 },
        { type: 'video', t: 'Loops in practice', min: 16 },
        { type: 'quiz', t: 'Control flow quiz', n: 3 },
      ]},
      { t: 'Functions and modules', items: [
        { type: 'video', t: 'Writing functions', min: 15 },
        { type: 'read', t: 'Scope and return values', min: 6, points: ['Variables created inside a function are local to it.', 'return sends a value back; without it a function returns None.', 'Pass data in through parameters instead of using globals.'] },
        { type: 'assign', t: 'Assignment 2: Tip calculator', due: 'Submitted', brief: 'Write a function that splits a bill and tip between friends.' },
      ]},
      { t: 'Data structures', items: [
        { type: 'video', t: 'Lists and tuples', min: 13 },
        { type: 'video', t: 'Dictionaries and sets', min: 15 },
        { type: 'read', t: 'Choosing the right structure', min: 7, points: ['List: ordered, allows duplicates, index access.', 'Set: unique items, fast membership checks.', 'Dict: key → value lookups in O(1) on average.', 'Tuple: like a list, but cannot change.'] },
        { type: 'quiz', t: 'Data structures quiz', n: 3 },
        { type: 'assign', t: 'Assignment 3: Contact book', due: 'Due Friday', brief: 'Build a contact book that can add, search and delete contacts using a dictionary. Submit a .py file.' },
      ]},
      { t: 'Algorithms and Big-O', items: [
        { type: 'video', t: 'Searching and sorting', min: 18 },
        { type: 'video', t: 'Big-O for interviews', min: 14 },
        { type: 'quiz', t: 'Algorithms quiz', n: 3 },
      ]},
      { t: 'Capstone project', items: [
        { type: 'read', t: 'Capstone brief', min: 8, points: ['Build a small REST API for a to-do app.', 'Include tests for every endpoint.', 'Present a 5-minute demo to your mentor.'] },
        { type: 'assign', t: 'Capstone: To-do REST API', due: 'Due in 6 weeks', brief: 'Submit your repository link and a short demo video.' },
      ]},
    ] },
  { id: 'py101', name: 'Python for Beginners', dur: '2 weeks', mode: 'Self-paced', color: '#2bc46b', price: 'Free', tag: 'Free course',
    about: 'A free starter course: write your first Python programs in short videos and quizzes.',
    modules: [
      { t: 'Getting started', items: [
        { type: 'video', t: 'What is programming?', min: 5 },
        { type: 'video', t: 'Your first program', min: 8 },
        { type: 'quiz', t: 'Quick check', n: 3 },
      ]},
      { t: 'Making decisions', items: [
        { type: 'video', t: 'If statements', min: 9 },
        { type: 'read', t: 'Comparison operators', min: 4, points: ['== checks equality; = assigns a value.', '!= means not equal.', '<, >, <=, >= compare numbers.'] },
        { type: 'quiz', t: 'Decisions quiz', n: 3 },
      ]},
    ] },
  { id: 'ds', name: 'Executive PG Program in Data Science & AI', dur: '12 months', mode: 'Online · live + mentorship', color: '#ff8a1f', price: 'Paid program', tag: 'Program',
    about: 'Statistics, machine learning, deep learning and GenAI, with industry projects and career support.',
    modules: [{ t: 'Python and statistics' }, { t: 'Machine learning' }, { t: 'Deep learning' }, { t: 'Generative AI' }, { t: 'Industry capstone' }] },
  { id: 'fs', name: 'Full Stack Development Bootcamp', dur: '6 months', mode: 'Online · cohort based', color: '#2fa4ff', price: 'Paid program', tag: 'Program',
    about: 'Build complete web apps with JavaScript, React, Node.js and databases.',
    modules: [{ t: 'HTML, CSS and JavaScript' }, { t: 'React' }, { t: 'Node.js and APIs' }, { t: 'Databases' }, { t: 'Deploying apps' }] },
  { id: 'sql', name: 'SQL Basics', dur: '1 week', mode: 'Self-paced', color: '#e2a300', price: 'Free', tag: 'Free course',
    about: 'Query data with SELECT, WHERE, JOIN and GROUP BY.',
    modules: [{ t: 'SELECT and WHERE' }, { t: 'JOINs' }, { t: 'GROUP BY' }] },
];

// Cities for City Cup tournaments
const CITIES = ['Bengaluru', 'Mumbai', 'Delhi NCR', 'Pune', 'Hyderabad', 'Chennai', 'Kolkata', 'Ahmedabad', 'Jaipur', 'Lucknow', 'Kochi', 'Chandigarh'];

// ---------- Bite-size reels in Courses ----------
// Paste upGrad Instagram reel links here, e.g. 'https://www.instagram.com/reel/ABC123xyz/'.
// When this list has links, Courses shows the real reels (embedded from Instagram) instead of the samples below.
const UPGRAD_REELS = [];
// Sample bite-size reels shown until real links are added (each beat shows for ~3 seconds)
const SAMPLE_REELS = [
  { tag: 'PYTHON', lang: 'python', title: 'List comprehensions in 30 seconds', len: '0:30', color: '#7c5cff', caption: 'One line instead of four. #python #bitesize',
    beats: [{ text: 'Loops that build a list can be one line.' }, { code: 'squares = []\nfor n in nums:\n    squares.append(n * n)' }, { code: 'squares = [n * n for n in nums]', note: 'Same result. Read it as: n×n for every n in nums.' }] },
  { tag: 'INTERVIEWS', title: '3 Big-O facts to remember', len: '0:25', color: '#ff8a1f', caption: 'Say these confidently in your next interview.',
    beats: [{ text: 'Dict and set lookups: O(1) on average.' }, { text: 'Sorting a list: O(n log n).' }, { text: 'Two nested loops over n: O(n²).' }] },
  { tag: 'PYTHON', lang: 'python', title: 'f-strings, the clean way to format', len: '0:20', color: '#2bc46b', caption: 'Stop gluing strings with +.',
    beats: [{ code: 'print("Hi " + name + ", you are " + str(age))' }, { code: 'print(f"Hi {name}, you are {age}")', note: 'Put an f before the quotes and variables in {}.' }] },
  { tag: 'CAREERS', title: 'What makes a project stand out', len: '0:35', color: '#2fa4ff', caption: 'Recruiters skim. Make it easy for them.',
    beats: [{ text: 'Solve a real problem you can explain in one line.' }, { text: 'Clean README with a demo GIF or link.' }, { text: 'Share one number: users, speed-up or time saved.' }] },
  { tag: 'GIT', title: 'Git in 30 seconds', len: '0:30', color: '#ff4b6e', caption: 'The three commands you use every day.',
    beats: [{ code: 'git add .', note: 'Stage your changes.' }, { code: 'git commit -m "Add login"', note: 'Save a snapshot with a message.' }, { code: 'git push', note: 'Send it to GitHub.' }] },
  { tag: 'DEBUGGING', lang: 'python', title: 'Read the error from the bottom', len: '0:20', color: '#e2a300', caption: 'The last line tells you what broke.',
    beats: [{ text: 'Python tracebacks end with the actual error.' }, { code: 'KeyError: "email"', note: 'The key "email" is missing from the dict.' }, { text: 'Fix: use d.get("email") or check if the key exists.' }] },
];

// ---------- Languages: JavaScript, Java and C++ content (Python content is above) ----------
Object.assign(UNITS, {
  javascript: [
    { title: 'Arrays', desc: 'Arrays, references and loops', lessons: [
      { title: 'Array basics', ex: [
        { type: 'choice', say: 'push() adds to the end.', code: ['const nums = [3, 1, 2];', 'nums.push(5);', 'console.log(nums.length);'], options: ['3', '4', '5', 'undefined'], answer: '4' },
        { type: 'slot', say: 'Fill the gaps so it returns the largest number.', code: ['function biggest(nums) {', '  let best = nums[0];', '  for (const n of nums) {', '    if (n {0} best) best = n;', '  }', '  return {1};', '}'], answers: ['>', 'best'], keys: ['>', '<', 'best', 'n'], output: 'biggest([4, 9, 2]) → 9', alt: 'return Math.max(...nums);' },
        { type: 'choice', say: 'Careful: arrays are references.', code: ['const a = [1, 2];', 'const b = a;', 'b.push(3);', 'console.log(a.length);'], options: ['2', '3', 'undefined', 'TypeError'], answer: '3' },
      ]},
      { title: 'Map and filter', ex: [
        { type: 'slot', say: 'Double every number.', code: ['const doubled = nums.{0}(n => n {1} 2);'], answers: ['map', '*'], keys: ['map', 'filter', '*', '+'], output: '[1, 2, 3] → [2, 4, 6]' },
        { type: 'order', say: 'Keep only the even numbers, then print them.', lines: ['const nums = [1, 2, 3, 4];', 'const evens = nums.filter(n => n % 2 === 0);', 'console.log(evens);'], output: '[2, 4]' },
      ]},
    ]},
    { title: 'Strings and objects', desc: 'Slicing, equality and counting', lessons: [
      { title: 'Strings', ex: [
        { type: 'choice', say: 'slice(start, end) stops before end.', code: ['const s = "hello";', 'console.log(s.slice(1, 3));'], options: ['el', 'he', 'ell', 'lo'], answer: 'el' },
        { type: 'choice', say: 'Loose vs strict equality.', code: ['console.log(1 == "1", 1 === "1");'], options: ['true false', 'true true', 'false false', 'false true'], answer: 'true false' },
        { type: 'slot', say: 'Count each word with an object.', code: ['const count = {};', 'for (const w of words) {', '  count[w] = (count[w] {0} 0) + 1;', '}'], answers: ['||'], keys: ['||', '&&', '+', '-'], output: '["a", "b", "a"] → { a: 2, b: 1 }' },
      ]},
    ]},
    { title: 'Complexity', desc: 'Big-O for JavaScript interviews', lessons: [
      { title: 'Big-O in JS', ex: [
        { type: 'choice', say: 'Sets are hash-based.', q: 'Average time for set.has(x)?', code: ['const seen = new Set(nums);', 'seen.has(42);'], options: ['O(1)', 'O(n)', 'O(log n)', 'O(n²)'], answer: 'O(1)' },
        { type: 'choice', say: 'includes() checks one item at a time.', q: 'Time complexity of arr.includes(x)?', code: ['arr.includes(x);'], options: ['O(n)', 'O(1)', 'O(log n)', 'O(n log n)'], answer: 'O(n)' },
        { type: 'order', say: 'Return the first duplicate.', lines: ['const seen = new Set();', 'for (const x of nums) {', '  if (seen.has(x)) return x;', '  seen.add(x);', '}'] },
      ]},
    ]},
  ],
  java: [
    { title: 'Arrays and lists', desc: 'Arrays, ArrayList and HashMap', lessons: [
      { title: 'Arrays', ex: [
        { type: 'choice', say: 'Arrays.sort sorts in place.', code: ['int[] nums = {3, 1, 2};', 'Arrays.sort(nums);', 'System.out.println(nums[nums.length - 1]);'], options: ['3', '2', '1', 'ArrayIndexOutOfBoundsException'], answer: '3' },
        { type: 'slot', say: 'Fill the gaps so it returns the largest number.', code: ['static int biggest(int[] nums) {', '    int best = nums[0];', '    for (int n : nums) {', '        if (n {0} best) best = n;', '    }', '    return {1};', '}'], answers: ['>', 'best'], keys: ['>', '<', 'best', 'n'], output: 'biggest({4, 9, 2}) → 9' },
        { type: 'choice', say: 'An ArrayList grows as you add.', code: ['List<Integer> list = new ArrayList<>();', 'list.add(5);', 'list.add(7);', 'System.out.println(list.size());'], options: ['2', '0', '7', '12'], answer: '2' },
      ]},
      { title: 'HashMap', ex: [
        { type: 'slot', say: 'Count words with a HashMap.', code: ['Map<String, Integer> count = new HashMap<>();', 'for (String w : words) {', '    count.put(w, count.{0}(w, 0) {1} 1);', '}'], answers: ['getOrDefault', '+'], keys: ['getOrDefault', 'get', '+', '-'], output: '[a, b, a] → {a=2, b=1}' },
        { type: 'order', say: 'Print each name in the list.', lines: ['List<String> names = List.of("Riya", "Kabir");', 'for (String n : names) {', '    System.out.println(n);', '}'], output: 'Riya\nKabir' },
      ]},
    ]},
    { title: 'Strings', desc: 'equals, substring and StringBuilder', lessons: [
      { title: 'Strings', ex: [
        { type: 'choice', say: 'Compare text the right way.', q: 'Which checks that two strings have the same text?', code: ['String a = "hi";', 'String b = new String("hi");'], options: ['a.equals(b)', 'a == b', 'a = b', 'a.same(b)'], answer: 'a.equals(b)' },
        { type: 'choice', say: 'substring(start, end) stops before end.', code: ['String s = "hello";', 'System.out.println(s.substring(1, 3));'], options: ['el', 'he', 'ell', 'lo'], answer: 'el' },
        { type: 'slot', say: 'Build a string efficiently in a loop.', code: ['StringBuilder sb = new {0}();', 'for (String w : words) sb.{1}(w);'], answers: ['StringBuilder', 'append'], keys: ['StringBuilder', 'String', 'append', 'add'], output: '[a, b, c] → "abc"' },
      ]},
    ]},
    { title: 'Complexity', desc: 'Big-O of Java collections', lessons: [
      { title: 'Collections Big-O', ex: [
        { type: 'choice', say: 'Hash maps are fast.', q: 'Average time for HashMap.get(key)?', code: ['map.get("key");'], options: ['O(1)', 'O(n)', 'O(log n)', 'O(n²)'], answer: 'O(1)' },
        { type: 'choice', say: 'TreeMap keeps keys sorted.', q: 'Time for TreeMap.get(key)?', code: ['treeMap.get("key");'], options: ['O(log n)', 'O(1)', 'O(n)', 'O(n log n)'], answer: 'O(log n)' },
        { type: 'choice', say: 'Two nested loops over n…', q: 'What is the time complexity?', code: ['for (int i = 0; i < n; i++)', '    for (int j = 0; j < n; j++)', '        total++;'], options: ['O(n²)', 'O(n)', 'O(log n)', 'O(1)'], answer: 'O(n²)' },
      ]},
    ]},
  ],
  cpp: [
    { title: 'Vectors and maps', desc: 'vector, sort and unordered_map', lessons: [
      { title: 'Vectors', ex: [
        { type: 'choice', say: 'push_back adds to the end.', code: ['vector<int> v = {3, 1, 2};', 'v.push_back(5);', 'cout << v.size();'], options: ['4', '3', '5', '0'], answer: '4' },
        { type: 'slot', say: 'Fill the gaps so it returns the largest number.', code: ['int biggest(vector<int>& v) {', '    int best = v[0];', '    for (int n : v)', '        if (n {0} best) best = n;', '    return {1};', '}'], answers: ['>', 'best'], keys: ['>', '<', 'best', 'n'], output: 'biggest({4, 9, 2}) → 9', alt: 'return *max_element(v.begin(), v.end());' },
        { type: 'choice', say: 'Sorting a vector.', code: ['vector<int> v = {3, 1, 2};', 'sort(v.begin(), v.end());', 'cout << v[0];'], options: ['1', '3', '2', '0'], answer: '1' },
      ]},
      { title: 'Maps', ex: [
        { type: 'slot', say: 'Count words with an unordered_map.', code: ['unordered_map<string, int> count;', 'for (auto& w : words)', '    count[w]{0};'], answers: ['++'], keys: ['++', '--', ' = 0', ' *= 2'], output: '{a, b, a} → a:2 b:1' },
        { type: 'order', say: 'Print each number.', lines: ['vector<int> v = {1, 2};', 'for (int x : v) {', '    cout << x << endl;', '}'], output: '1\n2' },
      ]},
    ]},
    { title: 'Strings and references', desc: 'substr, references and const&', lessons: [
      { title: 'Strings and references', ex: [
        { type: 'choice', say: 'substr(start, length) takes a length, not an end!', code: ['string s = "hello";', 'cout << s.substr(1, 3);'], options: ['ell', 'el', 'hel', 'llo'], answer: 'ell' },
        { type: 'choice', say: 'A reference is another name for a variable.', code: ['int a = 5;', 'int& r = a;', 'r = 9;', 'cout << a;'], options: ['9', '5', 'Error', '0'], answer: '9' },
        { type: 'slot', say: 'Pass a big vector without copying it.', code: ['void print(const vector<int>{0} v) {', '    for (int x : v) cout << x;', '}'], answers: ['&'], keys: ['&', '*', '[]', '%'], output: 'No copy is made.' },
      ]},
    ]},
    { title: 'Complexity', desc: 'Big-O of the STL', lessons: [
      { title: 'STL Big-O', ex: [
        { type: 'choice', say: 'Hash tables are fast.', q: 'Average time for an unordered_map lookup?', code: ['m.find(key);'], options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], answer: 'O(1)' },
        { type: 'choice', say: 'std::map is a balanced tree.', q: 'Time for a std::map lookup?', code: ['m.find(key);'], options: ['O(log n)', 'O(1)', 'O(n)', 'O(n log n)'], answer: 'O(log n)' },
        { type: 'choice', say: 'Sorting n items.', q: 'Time complexity of std::sort?', code: ['sort(v.begin(), v.end());'], options: ['O(n log n)', 'O(n)', 'O(n²)', 'O(log n)'], answer: 'O(n log n)' },
      ]},
    ]},
  ],
});

Object.assign(BUGS, {
  javascript: [
    { say: 'This should add up the array.', code: ['let total = 0;', 'for (let i = 0; i <= nums.length; i++) {', '  total += nums[i];', '}'], bug: 1, fix: 'for (let i = 0; i < nums.length; i++) {', opts: ['for (let i = 1; i <= nums.length; i++) {', 'for (let i = 0; i <= nums.length - 2; i++) {'], why: '<= reads one past the end and adds undefined, giving NaN.' },
    { say: 'Print "five" when the input is 5.', code: ['const input = "5";', 'if (input === 5) {', '  console.log("five");', '}'], bug: 1, fix: 'if (Number(input) === 5) {', opts: ['if (input = 5) {', 'if (input === "5" + 0) {'], why: 'input is a string. Convert it before a strict comparison.' },
    { say: 'Sort a copy, not the original.', code: ['const sorted = nums;', 'sorted.sort((a, b) => a - b);'], bug: 0, fix: 'const sorted = [...nums];', opts: ['const sorted = nums.sort;', 'let sorted = nums;'], why: 'Assigning an array copies the reference, so sort() changes nums too.' },
    { say: 'Sort numbers from smallest to largest.', code: ['const nums = [10, 2, 33];', 'nums.sort();'], bug: 1, fix: 'nums.sort((a, b) => a - b);', opts: ['nums.sort((a, b) => b - a);', 'nums.reverse();'], why: 'The default sort compares as strings, so 10 comes before 2.' },
  ],
  java: [
    { say: 'Greet Riya by name.', code: ['String a = scanner.next();', 'if (a == "Riya") {', '    System.out.println("Hi Riya");', '}'], bug: 1, fix: 'if (a.equals("Riya")) {', opts: ['if (a = "Riya") {', 'if (a.equals == "Riya") {'], why: '== compares references, not text. Use equals().' },
    { say: 'Print every item.', code: ['for (int i = 0; i <= nums.length; i++) {', '    System.out.println(nums[i]);', '}'], bug: 0, fix: 'for (int i = 0; i < nums.length; i++) {', opts: ['for (int i = 1; i <= nums.length; i++) {', 'for (int i = 0; i < nums.length - 1; i++) {'], why: 'i = nums.length is past the end: ArrayIndexOutOfBoundsException.' },
    { say: 'The average of 5 and 2 should be 3.5.', code: ['int a = 5, b = 2;', 'double avg = (a + b) / 2;'], bug: 1, fix: 'double avg = (a + b) / 2.0;', opts: ['double avg = a + b / 2;', 'int avg = (a + b) / 2;'], why: 'int / int drops the decimal: 3 instead of 3.5.' },
    { say: 'Print 1 to 10.', code: ['int i = 1;', 'while (i <= 10) {', '    System.out.println(i);', '    i--;', '}'], bug: 3, fix: '    i++;', opts: ['    i = 0;', '    i += 0;'], why: 'i-- counts down forever: an infinite loop.' },
  ],
  cpp: [
    { say: 'Print every element.', code: ['for (int i = 0; i <= v.size(); i++)', '    cout << v[i];'], bug: 0, fix: 'for (int i = 0; i < v.size(); i++)', opts: ['for (int i = 1; i <= v.size(); i++)', 'for (int i = 0; i < v.size() - 2; i++)'], why: 'v[v.size()] is past the end: undefined behaviour.' },
    { say: 'The average of 5 and 2 should be 3.5.', code: ['int a = 5, b = 2;', 'double avg = (a + b) / 2;'], bug: 1, fix: 'double avg = (a + b) / 2.0;', opts: ['double avg = a + b / 2;', 'int avg = (a + b) / 2;'], why: 'int / int drops the decimal.' },
    { say: 'Swap two numbers.', code: ['void swap2(int a, int b) {', '    int t = a; a = b; b = t;', '}'], bug: 0, fix: 'void swap2(int& a, int& b) {', opts: ['void swap2(int* a, int b) {', 'int swap2(int a, int b) {'], why: 'Without &, the function swaps copies, not the originals.' },
    { say: 'Print "ten" only when x is 10.', code: ['int x = 3;', 'if (x = 10) {', '    cout << "ten";', '}'], bug: 1, fix: 'if (x == 10) {', opts: ['if (x === 10) {', 'if (x => 10) {'], why: '= assigns 10, which is always true. Use ==.' },
  ],
});

Object.assign(SWIPE, {
  javascript: [
    ['typeof null === "object"', true, 'A famous JavaScript quirk.'],
    ['"5" + 1 === "51"', true, '+ with a string joins them.'],
    ['"5" - 1 === 4', true, '- converts the string to a number.'],
    ['0.1 + 0.2 === 0.3', false, 'Floating point gives 0.30000000000000004.'],
    ['[] === []', false, 'Two arrays are two different objects.'],
    ['NaN === NaN', false, 'NaN is not equal to anything, even itself.'],
    ['const lets you reassign a variable', false, 'const stops reassignment (objects can still change inside).'],
    ['map() returns a new array', true, 'It never changes the original.'],
    ['set.has(x) is O(1) on average', true, 'Sets are hash-based.'],
    ['arr.includes(x) is O(1)', false, 'It scans the array: O(n).'],
    ['let is block-scoped', true, 'It only exists inside its { } block.'],
    ['"abc".toUpperCase() === "ABC"', true, 'toUpperCase() makes capitals.'],
  ],
  java: [
    ['"hi" == new String("hi")', false, '== compares references. Use equals().'],
    ['"hi".equals(new String("hi"))', true, 'equals() compares the text.'],
    ['7 / 2 == 3 with ints', true, 'Integer division drops the decimal.'],
    ['Java strings are immutable', true, 'String methods return new strings.'],
    ['ArrayList.get(i) is O(1)', true, 'It is backed by an array.'],
    ['LinkedList.get(i) is O(1)', false, 'It walks the list: O(n).'],
    ['HashMap keeps insertion order', false, 'Use LinkedHashMap for that.'],
    ['TreeMap keeps keys sorted', true, 'It is a red-black tree.'],
    ['An int can be null', false, 'Primitives cannot be null. Integer can.'],
    ['Every class extends Object', true, 'Object is the root of all classes.'],
    ['A final variable can be reassigned', false, 'final means assign once.'],
    ['HashMap.get() is O(1) on average', true, 'Hashing gives constant time.'],
  ],
  cpp: [
    ['push_back is amortised O(1)', true, 'vector grows its capacity in chunks.'],
    ['std::map lookups are O(1)', false, 'map is a tree: O(log n). unordered_map is O(1) on average.'],
    ['7 / 2 == 3 with ints', true, 'Integer division drops the decimal.'],
    ['A reference can be null', false, 'A reference must refer to an object.'],
    ['With int& r = a, changing r changes a', true, 'A reference is another name for a.'],
    ['s.substr(1, 3) takes 3 characters', true, 'The second argument is a length.'],
    ['Reading v[v.size()] is safe', false, 'It is past the end: undefined behaviour.'],
    ['std::sort is O(n log n)', true, 'Introsort guarantees it.'],
    ['if (x = 5) compares x with 5', false, 'It assigns 5. Use ==.'],
    ['Passing const vector<int>& avoids a copy', true, 'Pass big objects by const reference.'],
    ['unordered_map keeps keys sorted', false, 'Use std::map for sorted keys.'],
    ['new without delete can leak memory', true, 'Prefer smart pointers.'],
  ],
});

// mix one "find the bug" exercise into each new language's first two units
['javascript', 'java', 'cpp'].forEach(l => { UNITS[l][0].lessons[0].ex.push({ type: 'bug', ...BUGS[l][0] }); UNITS[l][1].lessons[0].ex.push({ type: 'bug', ...BUGS[l][1] }); });

// Per-language extras: tip of the day, one interview question, recommended course
const LANG_META = {
  python: { tip: ['Use enumerate() instead of range(len())', ['for i, name in enumerate(names):', '    print(i, name)'], 'You get the index and the item together, with less code.'],
    iq: { q: 'What is the difference between a list and a set in Python, and when would you use each?', keys: ['order', 'duplicate', 'unique', 'hash', 'lookup', 'index'] }, course: 'py101' },
  javascript: { tip: ['Use const by default', ['const user = { name: "Riya" };', 'user.name = "Aarav"; // allowed', '// user = {};  would be an error'], 'const stops reassignment, not changes inside an object.'],
    iq: { q: 'What is the difference between == and === in JavaScript?', keys: ['type', 'coercion', 'strict', 'convert', 'equal', 'value'] }, course: 'fs' },
  java: { tip: ['Count with getOrDefault', ['map.put(w, map.getOrDefault(w, 0) + 1);'], 'No null checks needed when counting.'],
    iq: { q: 'What is the difference between an ArrayList and a LinkedList?', keys: ['array', 'node', 'index', 'insert', 'o(1)', 'o(n)', 'memory'] }, course: 'swdev' },
  cpp: { tip: ['Pass big objects by const reference', ['void print(const vector<int>& v);'], 'No copy is made, and the function cannot change it.'],
    iq: { q: 'What is the difference between a pointer and a reference in C++?', keys: ['null', 'address', 'reassign', 'alias', 'memory', 'dereference'] }, course: 'swdev' },
};

// Learners per language, used for leaderboard ranks (sample numbers)
const LANG_LEARNERS = { python: 2340, javascript: 1810, java: 1460, cpp: 1290 };

// ================= v2 structure content (all sample data) =================
// Skills in demand: what employers ask for, per language (sample market data)
const SKILLS_DEMAND = {
  python: [['Data structures', 92, 'Arrays'], ['Pandas and SQL', 84, null], ['APIs with FastAPI', 71, null], ['Debugging', 68, 'Debugging'], ['Big-O analysis', 64, 'Complexity']],
  javascript: [['React', 94, null], ['Async / await', 81, null], ['Arrays and objects', 77, 'Arrays'], ['Debugging', 70, 'Debugging'], ['Big-O analysis', 52, 'Complexity']],
  java: [['Spring Boot', 90, null], ['Collections', 86, 'Arrays and lists'], ['DSA', 82, 'Complexity'], ['Debugging', 66, 'Debugging'], ['String handling', 58, 'Strings']],
  cpp: [['DSA', 95, 'Complexity'], ['STL', 88, 'Vectors and maps'], ['Pointers and references', 72, 'Strings and references'], ['Debugging', 61, 'Debugging'], ['System design basics', 49, null]],
};
// What's new: evergreen explainers on AI, tech and product
const WHATS_NEW = [
  { tag: 'AI', title: 'What is an AI agent?', color: '#7c5cff', min: 3, author: 'upGrad editorial',
    body: 'A model that plans steps, uses tools like search or code, and checks its own work.',
    paras: ['An AI agent is a language model that does more than answer once. It is given a goal, breaks it into steps, and uses tools such as web search, a code runner or an app’s API to complete them.',
      'After each step it looks at the result and decides what to do next, so it can recover from mistakes. That loop of plan, act and check is what makes it an agent rather than a chatbot.',
      'For developers, building agents is mostly about good tools and guardrails: clear function definitions, limits on what the agent may do, and logs so you can see why it acted.'],
    takeaways: ['Agents plan, use tools and check their work in a loop', 'Tools are functions the model is allowed to call', 'Guardrails and logging matter as much as the model'],
    tryLabel: 'Think like an engineer in a scenario puzzle', tryGo: 'scn' },
  { tag: 'TECH', title: 'Vector databases in 2 minutes', color: '#2fa4ff', min: 2, author: 'upGrad editorial',
    body: 'They store meaning as numbers, so apps can find similar text, images or products.',
    paras: ['A vector database stores embeddings: lists of numbers that capture the meaning of text, images or products. Items with similar meaning end up close together.',
      'Instead of matching exact keywords, you search by distance, so “cheap running shoes” can find “budget jogging sneakers”. This powers semantic search, recommendations and retrieval for AI chatbots.',
      'Under the hood they use approximate nearest-neighbour indexes, so searches stay fast across millions of vectors: the same idea as building an index instead of looping over everything.'],
    takeaways: ['Embeddings turn meaning into numbers', 'Search by similarity, not exact words', 'Indexes keep it fast at scale'],
    tryLabel: 'Practise lookups and hashing on your skill path', tryGo: 'path' },
  { tag: 'PRODUCT', title: 'How A/B tests decide features', color: '#ff8a1f', min: 3, author: 'upGrad editorial',
    body: 'Show two versions to similar users and keep the one that moves the metric.',
    paras: ['An A/B test shows two versions of a feature to similar groups of users at the same time, then compares a metric such as sign-ups or checkout rate.',
      'Random assignment is the key: it makes the groups alike, so a difference in the metric is likely caused by the change and not by who happened to see it.',
      'Good tests pick one main metric before starting, run long enough to reach enough users, and watch guardrail metrics so a win in one place does not hurt another.'],
    takeaways: ['Randomly split similar users into A and B', 'Decide the main metric before you start', 'Run long enough, and watch guardrail metrics'],
    tryLabel: 'Test your instincts in a quick-fire round', tryGo: 'swipe' },
];
// Scenario puzzles: real-world situations with 3 decisions each (2 = best, 1 = okay, 0 = poor)
const SCENARIOS = [
  { title: 'The search page is slow', context: 'Your shop has 1 million products. Search loops over every product for each query and takes 4 seconds.', steps: [
    { q: 'What do you do first?', o: [['Measure where the time goes with a profiler', 2, 'Always measure before you change anything.'], ['Buy a bigger server', 1, 'It may help a bit, but it hides the real problem.'], ['Rewrite the app in another language', 0, 'Huge effort, and the slow algorithm stays slow.']] },
    { q: 'The loop over all products is the problem. Fix?', o: [['Build an index (a dict from word → product ids)', 2, 'Lookups drop from O(n) to about O(1) per word.'], ['Search only the first 1,000 products', 0, 'Fast, but most results go missing.'], ['Run the loop in two threads', 1, 'At best 2× faster: still O(n).']] },
    { q: 'How do you make sure it stays fast?', o: [['Add a performance test with a time budget', 2, 'A test catches the next slowdown before users do.'], ['Ask users to report slowness', 0, 'You will hear about it too late.'], ['Check it manually before big releases', 1, 'Better than nothing, but easy to forget.']] },
  ]},
  { title: 'A login bug in production', context: 'Some users say they cannot log in since this morning’s release. Others can.', steps: [
    { q: 'First step?', o: [['Reproduce it and check the error logs', 2, 'Facts first: who is affected and what the error says.'], ['Roll back immediately without looking', 1, 'Safe, but you lose the chance to learn what broke.'], ['Tell users to clear their cache', 0, 'A guess, not a fix.']] },
    { q: 'Logs show an error only for emails with capital letters.', o: [['Normalise emails with lower() on signup and login', 2, 'Fixes the cause for every user.'], ['Ask affected users to change their email', 0, 'Pushes your bug onto users.'], ['Special-case the users who complained', 1, 'Others will still hit it.']] },
    { q: 'Before shipping the fix?', o: [['Write a test with a mixed-case email', 2, 'The bug can never sneak back.'], ['Ship quickly, test later', 0, '“Later” rarely comes.'], ['Ask a teammate to try logging in once', 1, 'Helpful, but not repeatable.']] },
  ]},
  { title: 'Duplicate orders', context: 'Customers who double-tap “Pay” are charged twice.', steps: [
    { q: 'What is the root cause?', o: [['The server handles the same request twice', 2, 'The client retries, and the server does not notice.'], ['Customers tap too fast', 0, 'Users will always double-tap. Design for it.'], ['The database is slow', 1, 'It makes it more likely, but is not the cause.']] },
    { q: 'Best fix?', o: [['Send an order id and ignore ids already seen (idempotency)', 2, 'A set of seen ids makes repeats harmless.'], ['Disable the button after one tap', 1, 'Helps, but network retries still duplicate.'], ['Refund duplicates every night', 0, 'Customers are still charged twice.']] },
    { q: 'Where do you keep the seen ids?', o: [['In the database with a unique constraint', 2, 'Survives restarts and works across servers.'], ['In a variable in one server’s memory', 0, 'Lost on restart; other servers cannot see it.'], ['In the browser', 1, 'The server should not trust the client for this.']] },
  ]},
  { title: 'Two-sum, live in an interview', context: 'The interviewer asks: given a list and a target, return two indexes that add up to the target.', steps: [
    { q: 'How do you start?', o: [['Ask about edge cases: duplicates, no answer, size', 2, 'Clarifying shows how you think.'], ['Start typing code immediately', 0, 'You may solve the wrong problem.'], ['Say you have seen this before', 1, 'Honest, but show your reasoning anyway.']] },
    { q: 'First solution?', o: [['Two nested loops, then explain it is O(n²)', 2, 'A working brute force plus Big-O is a great start.'], ['Sort and use two pointers, losing the indexes', 0, 'Sorting breaks the original indexes.'], ['Stay silent until you find the best answer', 1, 'Interviewers want to hear your thinking.']] },
    { q: 'How do you optimise?', o: [['Use a dict of value → index in one pass: O(n)', 2, 'Classic trade of memory for speed.'], ['Use binary search inside the loop', 1, 'Only works on sorted data: O(n log n).'], ['Run it on more machines', 0, 'Not what an algorithm question is asking.']] },
  ]},
];
// Teams for team tournaments (sample)
const COLLEGES = ['IIT Delhi', 'BITS Pilani', 'VIT Vellore', 'NIT Trichy', 'Delhi University', 'Manipal Institute of Technology', 'SRM Institute', 'Anna University'];
const COMPANIES = ['TCS', 'Infosys', 'Wipro', 'Accenture', 'Cognizant', 'HCLTech', 'Capgemini', 'Tech Mahindra'];
// Badges: [id, name, how to earn, icon, colour]
const BADGES = [
  ['streak7', '7-day streak', 'Learn 7 days in a row', 'flame', '#ff8a1f'],
  ['streak30', '30-day streak', 'Learn 30 days in a row', 'flame', '#d96d06'],
  ['silver', 'Silver coder', 'Reach Silver in any language', 'shield', '#9aa5b4'],
  ['gold', 'Gold coder', 'Reach Gold in any language', 'shield', '#e2a300'],
  ['firstwin', 'First win', 'Win a 1v1 match', 'trophy', '#2bc46b'],
  ['champion', 'Champion', 'Win a tournament', 'trophy', '#e2a300'],
  ['bugs', 'Bug squasher', 'Squash 10 bugs', 'x', '#ff4b6e'],
  ['boss', 'Boss slayer', 'Beat a unit boss', 'bolt', '#2d2f45'],
  ['polyglot', 'Polyglot', 'Earn XP in 2 languages', 'code', '#7c5cff'],
  ['interview', 'Interview ready', 'Score 70%+ in a mock interview', 'mic', '#2fa4ff'],
  ['connector', 'Connector', 'Get 10 friends to join', 'user', '#25a35a'],
];

// ---------- Free and Plus tiers (proposal; edit freely) ----------
const PLUS = { price: { monthly: 199, yearly: 1499 }, trialDays: 7, free: { ranked: 3, interview: 1 } };
// Plus-only features: id → [title, description]. Delete an entry to make that feature free.
const PLUS_FEATURES = {
  jobagent: ['Job Agent', 'Applies to matching jobs for you, within your rules'],
  events: ['Exclusive networking events', 'RSVP to hiring mixers, meetups and hackathons across India'],
  hearts: ['Unlimited hearts', 'Keep learning after mistakes'],
  ranked: ['Unlimited rated matches', `Free plan: ${PLUS.free.ranked} rated 1v1 matches a day`],
  recap: ['Full AI recap', 'What you got wrong and what to learn next, after every match'],
  interview: ['Unlimited AI mock interviews', `Free plan: ${PLUS.free.interview} interview to try`],
  mockpro: ['Stress, culture-fit and persona interviews', 'Practise every kind of interview round'],
  ratings: ['Skill ratings and learning plan', 'A rating per skill plus what to learn next'],
  skilltest: ['AI skill test', 'Find your exact level'],
  scenario: ['Scenario puzzles', 'Real-world engineering decisions'],
  resume: ['Resume PDF', 'Download the resume built from your profile'],
  bespoke: ['Bespoke job applications', 'Apply to roles reserved for top-ranked coders'],
  privtour: ['Create private tournaments', 'Run knockouts with your friends'],
  teamtour: ['Team tournaments', 'Play for your college or company'],
};

// ---------- Mock interview types (Stress, Culture and Persona are Plus) ----------
const INTERVIEW_TYPES = {
  technical: { name: 'Technical round', icon: 'code', color: '#7c5cff', desc: 'Core concepts and problem solving in your language.', who: { name: 'Ada', title: 'AI interviewer', color: '#7c5cff' }, dims: ['Content', 'Clarity'] },
  stress: { name: 'Stress interview', icon: 'flame', color: '#ff4b6e', desc: '45-second timers, interruptions and push-back. Stay calm.', who: { name: 'Rohan', title: 'Pressure-test interviewer', color: '#ff4b6e' }, timer: 45, dims: ['Content', 'Composure', 'Clarity'],
    pushbacks: ['Be more specific.', 'That sounds rehearsed. Give me a real example.', 'Faster, please. We are short on time.', 'Hmm. Why should I believe that?'],
    qs: [
      { q: 'You have 45 seconds. Why should we hire you over 200 other applicants?', keys: ['skill', 'project', 'result', 'impact', 'learn', 'team'] },
      { q: 'Your code just broke production and the CEO wants an update. What do you say?', keys: ['rollback', 'fix', 'root cause', 'update', 'impact', 'prevent'] },
      { q: 'I don’t think your last answer was good enough. Defend it or improve it.', keys: ['because', 'example', 'improve', 'data', 'result'] },
      { q: 'Explain recursion to me like I’m impatient. Go.', keys: ['function', 'calls itself', 'base case', 'smaller', 'stack'] },
      { q: 'Your deadline just moved up by two days. What do you cut?', keys: ['priority', 'scope', 'must', 'stakeholder', 'quality', 'communicat'] },
    ] },
  culture: { name: 'Culture-fit round', icon: 'user', color: '#2bc46b', desc: 'Values, teamwork and conflict. Answer with the STAR method.', who: { name: 'Priya', title: 'People and culture', color: '#2bc46b' }, star: true, dims: ['Content', 'STAR structure', 'Clarity'],
    qs: [
      { q: 'Tell me about a time you disagreed with a teammate. What happened?', keys: ['listen', 'understand', 'data', 'compromise', 'result', 'team'] },
      { q: 'Describe a mistake you made and what you learned from it.', keys: ['mistake', 'own', 'learn', 'fix', 'chang', 'result'] },
      { q: 'How do you like to receive feedback?', keys: ['direct', 'often', 'specific', 'improve', 'ask'] },
      { q: 'Tell me about a time you helped someone else succeed.', keys: ['help', 'mentor', 'team', 'result', 'share'] },
      { q: 'What kind of team culture helps you do your best work?', keys: ['trust', 'ownership', 'feedback', 'learning', 'collaborat'] },
    ] },
  persona: { name: 'Persona interviewer', icon: 'spark', color: '#2fa4ff', desc: 'Pick who interviews you: HR, a tech lead, a founder or a bar raiser.', dims: ['Content', 'Persona fit', 'Clarity'] },
};
const PERSONAS = {
  hr: { name: 'Priya', title: 'Friendly HR partner', color: '#2bc46b', style: 'Warm and encouraging. Cares about motivation and fit.', ack: ['Thanks for sharing that!', 'That’s helpful, thank you.', 'I like that.'],
    qs: [{ q: 'Tell me a little about yourself and what you enjoy building.', keys: ['build', 'enjoy', 'project', 'learn', 'team'] }, { q: 'Why are you interested in this role?', keys: ['learn', 'impact', 'skill', 'grow', 'product'] }, { q: 'Where do you see yourself in two years?', keys: ['grow', 'lead', 'skill', 'impact', 'learn'] }, { q: 'Is there anything you’d like to ask us?', keys: ['team', 'learn', 'success', 'culture', 'mentor'] }] },
  lead: { name: 'Arjun', title: 'Strict tech lead', color: '#2d2f45', style: 'Terse and deep. Wants precise, technical answers.', ack: ['Okay.', 'Go on.', 'Noted. Next.'],
    qs: [{ q: 'Walk me through how a hash map handles collisions.', keys: ['bucket', 'chain', 'probe', 'hash', 'collision', 'load factor'] }, { q: 'When would you avoid recursion?', keys: ['stack', 'depth', 'overflow', 'iterative', 'memory'] }, { q: 'How do you review someone else’s code?', keys: ['readab', 'test', 'edge', 'naming', 'feedback'] }, { q: 'An API is slow. How do you find out why?', keys: ['measure', 'profil', 'log', 'database', 'query', 'cache'] }] },
  founder: { name: 'Meera', title: 'Startup founder', color: '#ff8a1f', style: 'Fast and scrappy. Looks for ownership and bias to action.', ack: ['Love the energy.', 'Good, keep going.', 'That’s the founder mindset.'],
    qs: [{ q: 'There’s no spec, just a customer problem. How do you start?', keys: ['talk', 'customer', 'problem', 'prototype', 'iterate', 'measure'] }, { q: 'Tell me about something you built without being asked.', keys: ['built', 'own', 'initiative', 'user', 'result'] }, { q: 'How do you choose between shipping fast and doing it right?', keys: ['trade', 'risk', 'user', 'iterat', 'quality', 'debt'] }, { q: 'Why a startup and not a big company?', keys: ['learn', 'ownership', 'impact', 'speed', 'grow'] }] },
  barraiser: { name: 'Vikram', title: 'Big-tech bar raiser', color: '#7c5cff', style: 'Structured and probing. Expects trade-offs and depth.', ack: ['Let’s go deeper.', 'What are the trade-offs?', 'Okay, and at scale?'],
    qs: [{ q: 'Design a URL shortener. Start with the requirements.', keys: ['requirement', 'scale', 'hash', 'database', 'cache', 'collision'] }, { q: 'How would you find the 10 most frequent words in a huge file?', keys: ['hash', 'count', 'heap', 'stream', 'memory', 'sort'] }, { q: 'Tell me about the hardest bug you fixed.', keys: ['reproduc', 'root cause', 'log', 'fix', 'test', 'learn'] }, { q: 'What would you do in your first 90 days here?', keys: ['learn', 'codebase', 'deliver', 'relationship', 'goal'] }] },
};

// ---------- Exclusive networking events for Plus members (sample) ----------
const EVENTS = [
  { id: 'e1', type: 'Hiring mixer', title: 'Python & Data Hiring Mixer', city: 'Bengaluru', venue: 'Co-working hub, Koramangala', day: 3, time: '6:30 pm – 9:00 pm', spots: 120, taken: 96, langs: ['python'], color: '#2fa4ff',
    about: 'Meet engineering managers from hiring partners, do quick 10-minute chats and leave with referrals.', agenda: ['6:30 Check-in and networking', '7:00 Lightning talks from hiring teams', '7:45 Speed chats with recruiters', '8:30 Open networking'], speakers: ['Neha Sharma · Engineering Manager', 'Rahul Iyer · Talent Lead'] },
  { id: 'e2', type: 'Meetup', title: 'Frontend Friday: React in Production', city: 'Pune', venue: 'Tech park auditorium, Hinjewadi', day: 5, time: '5:00 pm – 8:00 pm', spots: 80, taken: 51, langs: ['javascript'], color: '#e2a300',
    about: 'Real stories of shipping React apps at scale, plus a portfolio review corner.', agenda: ['5:00 Welcome', '5:15 Talk: Performance budgets', '6:00 Talk: Testing UI the sane way', '7:00 Portfolio reviews'], speakers: ['Ankit Rao · Staff Frontend Engineer', 'Sara Khan · Product Designer'] },
  { id: 'e3', type: 'Tech talk', title: 'Java at Scale: Lessons from Fintech', city: 'Gurugram', venue: 'Business centre, Cyber City', day: 8, time: '6:00 pm – 8:30 pm', spots: 100, taken: 88, langs: ['java'], color: '#ff4b6e',
    about: 'How payments teams design reliable Java services, and what they look for when hiring.', agenda: ['6:00 Networking', '6:30 Talk: Idempotent payment APIs', '7:15 Panel: Hiring Java engineers', '8:00 Q&A'], speakers: ['Vivek Menon · Principal Engineer', 'Pooja Nair · Head of Talent'] },
  { id: 'e4', type: 'Hackathon', title: 'DSA Sprint: 6-Hour Hackathon', city: 'Hyderabad', venue: 'Innovation lab, HITEC City', day: 10, time: '10:00 am – 4:00 pm', spots: 150, taken: 132, langs: ['cpp', 'java', 'python'], color: '#7c5cff',
    about: 'Teams of three solve algorithm challenges. Top teams get interview fast-tracks with partner companies.', agenda: ['10:00 Team formation', '10:30 Hacking begins', '2:30 Submissions', '3:15 Results and prizes'], speakers: ['Judges from partner engineering teams'] },
  { id: 'e5', type: 'Workshop', title: 'Crack the Interview: Live Mock Panels', city: 'Mumbai', venue: 'Conference centre, BKC', day: 12, time: '11:00 am – 2:00 pm', spots: 60, taken: 22, langs: [], color: '#2bc46b',
    about: 'Take a live mock interview in front of a panel of working engineers and get instant feedback.', agenda: ['11:00 How panels score you', '11:30 Live mock interviews', '1:30 Feedback round-up'], speakers: ['A panel of senior engineers from partner companies'] },
  { id: 'e6', type: 'Meetup', title: 'Women in Code: Coffee & Careers', city: 'Chennai', venue: 'Café co-working space, Nungambakkam', day: 6, time: '10:00 am – 12:30 pm', spots: 50, taken: 31, langs: [], color: '#ff8a1f',
    about: 'An informal morning of mentoring circles and career conversations.', agenda: ['10:00 Welcome coffee', '10:30 Mentoring circles', '11:45 Open Q&A'], speakers: ['Divya Krishnan · Engineering Lead'] },
  { id: 'e7', type: 'Tech talk', title: 'GenAI for Developers: Build Your First Agent', city: 'Online', venue: 'Live on Zoom', day: 2, time: '7:00 pm – 8:30 pm', spots: 1000, taken: 640, langs: ['python', 'javascript'], color: '#7c5cff',
    about: 'Hands-on session: build a small AI agent that uses tools, with code you can take home.', agenda: ['7:00 What agents are', '7:20 Live build', '8:10 Q&A'], speakers: ['upGrad faculty'] },
  { id: 'e8', type: 'Hiring mixer', title: 'Startup Night: Meet 15 Hiring Startups', city: 'Delhi NCR', venue: 'Rooftop venue, Connaught Place', day: 9, time: '6:00 pm – 9:30 pm', spots: 200, taken: 174, langs: [], color: '#ff4b6e',
    about: 'Fast-growing startups pitch their teams and roles. Bring your resume and meet founders directly.', agenda: ['6:00 Check-in', '6:30 Startup pitches', '7:30 Booth networking', '9:00 Wrap-up'], speakers: ['Founders from 15 startups'] },
];

// ---------- Invite friends: sources (sample people) and referral rewards ----------
const INVITE_SOURCES = {
  phone: { label: 'Contacts', title: 'Find friends from your contacts', ask: 'Allow access to your contacts?', why: 'We check which of your contacts are on Code Games so you can challenge or invite them.', cta: 'Sync phone contacts', bg: 'var(--good)', btn: 'var(--good)', icon: '☎',
    people: [['Aditya Verma', 'Mobile · +91 98••• ••210', true], ['Sneha Pillai', 'Mobile · +91 97••• ••455', false], ['Karan Malhotra', 'Mobile · +91 99••• ••872', false], ['Fatima Sheikh', 'Mobile · +91 90••• ••318', true], ['Rahul Joshi', 'Mobile · +91 88••• ••904', false], ['Nisha Reddy', 'Mobile · +91 96••• ••127', false], ['Varun Bhat', 'Mobile · +91 93••• ••660', false]] },
  ig: { label: 'Instagram', title: 'Find friends from Instagram', ask: 'Connect Instagram?', why: 'We look for people you follow who are on Code Games, and let you invite the rest.', cta: 'Connect Instagram', bg: 'linear-gradient(45deg,#f58529,#dd2a7b,#8134af)', btn: '#dd2a7b', icon: 'IG',
    people: [['Ishaan Kapoor', '@ishaan.codes', true], ['Tanvi Rao', '@tanvi.builds', false], ['Dev Mehra', '@devmehra', false], ['Ritika Sen', '@ritika.dev', false], ['Omkar Patil', '@omkar_p', true]] },
  fb: { label: 'Facebook', title: 'Find friends from Facebook', ask: 'Connect Facebook?', why: 'We look for your Facebook friends who are on Code Games, and let you invite the rest.', cta: 'Connect Facebook', bg: '#1877f2', btn: '#1877f2', icon: 'f',
    people: [['Ankita Das', 'Facebook friend', false], ['Siddharth Rao', 'Facebook friend', true], ['Megha Kulkarni', 'Facebook friend', false], ['Pranav Shetty', 'Facebook friend', false]] },
};
// Rewards unlock as invited friends join
const REFERRAL_REWARDS = [
  { n: 1, label: '100 gems', gems: 100 },
  { n: 3, label: '7 days of Plus', plusDays: 7 },
  { n: 5, label: '1 month of Plus', plusDays: 30 },
  { n: 10, label: 'Connector badge + event pass', gems: 500 },
];
