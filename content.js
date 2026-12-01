// All sample content. Each track has units; each unit has lessons; each lesson has exercises.
// Exercise types:
//   grid   – guide the robot with blocks. start [x, y, dir] (dir 0 up, 1 right, 2 down, 3 left), goal [x, y]
//   slot   – tap word tiles to fill the blanks {0}, {1}… in the code
//   choice – pick one answer
//   order  – tap lines to put the code in the right order

const TRACKS = {
  explorer: { name: 'Explorer', who: 'School kids', sub: 'Think like a programmer with blocks', color: '#ff8a1f', icon: 'puzzle' },
  builder:  { name: 'Builder',  who: 'College students', sub: 'Learn Python one concept at a time', color: '#7c5cff', icon: 'code' },
  pro:      { name: 'Pro',      who: 'Job seekers', sub: 'Interview problems and debugging', color: '#2fa4ff', icon: 'brief' },
};

const UNIT_COLORS = [['#7c5cff', '#5b3ce0'], ['#2bc46b', '#1f9f55'], ['#ff8a1f', '#d96d06'], ['#2fa4ff', '#1782d6']];

const UNITS = {
  explorer: [
    { title: 'Sequences', desc: 'Give Bugsy step-by-step commands', lessons: [
      { title: 'First steps', ex: [
        { type: 'grid', say: 'Move me onto the flag!', start: [0, 4, 1], goal: [3, 4], walls: [], max: 6, hint: 'Forward ×3' },
        { type: 'grid', say: 'Now go up to the flag.', start: [0, 4, 0], goal: [0, 1], walls: [], max: 6, hint: 'Forward ×3' },
      ]},
      { title: 'Turning', ex: [
        { type: 'grid', say: 'You will need to turn once.', start: [0, 4, 1], goal: [2, 2], walls: [[3, 4], [4, 3]], max: 8, hint: 'Forward ×2, Left, Forward ×2' },
        { type: 'grid', say: 'Go down, then turn.', start: [0, 0, 2], goal: [2, 2], walls: [[1, 1]], max: 8, hint: 'Forward ×2, Left, Forward ×2' },
      ]},
    ]},
    { title: 'Detours', desc: 'Find a way around walls', lessons: [
      { title: 'Around the wall', ex: [
        { type: 'grid', say: 'A wall is in the way. Go around it!', start: [0, 2, 1], goal: [4, 2], walls: [[2, 2]], max: 12, hint: 'Forward, Left, Forward, Right, Forward ×2, Right, Forward, Left, Forward' },
        { type: 'choice', say: 'I face up. Where do I face after Right, Right?', q: 'Which way does Bugsy face?', code: ['Right', 'Right'], plain: true, options: ['Up', 'Down', 'Left', 'Right'], answer: 'Down' },
      ]},
      { title: 'Long trip', ex: [
        { type: 'grid', say: 'Take the long way home.', start: [4, 4, 3], goal: [0, 0], walls: [[1, 4], [3, 2]], max: 12, hint: 'Forward ×2, Right, Forward ×4, Left, Forward ×2' },
        { type: 'grid', say: 'Squeeze past the wall.', start: [2, 4, 0], goal: [2, 0], walls: [[2, 2]], max: 12, hint: 'Forward, Left, Forward, Right, Forward ×2, Right, Forward, Left, Forward' },
      ]},
    ]},
  ],
  builder: [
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
  ],
  pro: [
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

const BOTS = {
  easy:   { name: 'Blip',   level: 'Easy',   bio: 'A sleepy slime. Takes its time.',      color: '#2bc46b', delta: -200, t: [38, 60], miss: 0.35 },
  medium: { name: 'Glitch', level: 'Medium', bio: 'One eye, zero chill.',                 color: '#ff8a1f', delta: 0,    t: [24, 40], miss: 0.2 },
  hard:   { name: 'Crash',  level: 'Hard',   bio: 'Fast, spiky and hates losing.',        color: '#ff4b6e', delta: 150,  t: [15, 26], miss: 0.12 },
  expert: { name: 'Kernel', level: 'Expert', bio: 'The boss of all bugs.',                color: '#4b3fa8', delta: 300,  t: [9, 16],  miss: 0.06 },
};
Object.keys(BOTS).forEach(k => { BOTS[k].kind = k; });
const TRACK_BOTS = { explorer: ['easy', 'medium'], builder: ['easy', 'medium', 'hard'], pro: ['medium', 'hard', 'expert'] };

const LEAGUE = [['Aarav K', 420], ['Diya M', 365], ['Kabir S', 310], ['Ananya R', 284], ['Vihaan P', 240], ['Ishita G', 198], ['Arjun T', 176], ['Meera N', 150], ['Rohan D', 122], ['Saanvi B', 95], ['Kunal V', 64], ['Tara J', 30]];
const AV_COLORS = ['#ff8a1f', '#2bc46b', '#2fa4ff', '#ff4b6e', '#7c5cff', '#e2a300'];

// Matchmaking settings for the prototype.
// disguisedBots: Quick match (Builder and Pro only) pairs you with a bot that is presented as a ranked human
// opponent. Explorer (kids) always gets clearly labelled bots. Set to false to go back to the honest 15 s bot offer.
const MATCH = { disguisedBots: true, findAfter: [4, 9] };
const PLAYERS = [['Aarav Shah', 'Pune'], ['Diya Kapoor', 'Delhi'], ['Kabir Mehta', 'Mumbai'], ['Ananya Rao', 'Bengaluru'], ['Vihaan Patel', 'Ahmedabad'], ['Ishita Gupta', 'Jaipur'], ['Arjun Thakur', 'Chandigarh'], ['Meera Nair', 'Kochi'], ['Rohan Das', 'Kolkata'], ['Saanvi Bose', 'Hyderabad'], ['Kunal Verma', 'Lucknow'], ['Zoya Farooqui', 'Bhopal'], ['Neel Agarwal', 'Indore'], ['Riddhi Chawla', 'Noida']];

// ---------- Bug Hunt: find the line with the bug, then pick the fix ----------
// bug = index of the buggy line, fix = the corrected line, opts = wrong fixes, plain = block code (no syntax colours)
const BUGS = {
  explorer: [
    { say: 'Bugsy should move 3 squares forward.', plain: true, code: ['Forward', 'Forward', 'Turn left'], bug: 2, fix: 'Forward', opts: ['Turn right', 'Turn left ×2'], why: 'The last step turns instead of moving.' },
    { say: 'Bugsy faces up and should end up facing right.', plain: true, code: ['Turn left', 'Forward'], bug: 0, fix: 'Turn right', opts: ['Forward', 'Turn left ×2'], why: 'From facing up, a right turn faces right.' },
    { say: 'Bugsy should move exactly 4 squares.', plain: true, code: ['Repeat 3 ×', '    Forward', '    Forward'], bug: 0, fix: 'Repeat 2 ×', opts: ['Repeat 4 ×', 'Repeat 1 ×'], why: '3 repeats of 2 steps is 6 squares, not 4.' },
    { say: 'Bugsy should turn around to face the other way.', plain: true, code: ['Turn right', 'Turn left'], bug: 1, fix: 'Turn right', opts: ['Forward', 'Repeat 0 ×'], why: 'Right then left cancel out. Two rights turn you around.' },
    { say: 'Bugsy should step forward twice, then turn right.', plain: true, code: ['Forward', 'Forward', 'Turn left'], bug: 2, fix: 'Turn right', opts: ['Forward', 'Turn left ×2'], why: 'It should turn right, not left.' },
  ],
  builder: [
    { say: 'This should add up all the numbers.', code: ['nums = [1, 2, 3]', 'total = 0', 'for n in nums:', '    total = n', 'print(total)'], bug: 3, fix: '    total += n', opts: ['    total == n', '    n += total'], why: 'total = n overwrites the sum each time. Use +=.' },
    { say: 'This should greet Riya.', code: ['name = "Riya"', 'print("Hi " + Name)'], bug: 1, fix: 'print("Hi " + name)', opts: ['print("Hi " - name)', 'print(Hi + name)'], why: 'Python is case-sensitive: Name is not name.' },
    { say: 'This should print your age next year.', code: ['age = input("Age? ")', 'print(age + 1)'], bug: 1, fix: 'print(int(age) + 1)', opts: ['print(age + "1")', 'print(age.add(1))'], why: 'input() returns text. Convert it with int() first.' },
    { say: 'This should print 1 to 5.', code: ['for i in range(1, 5):', '    print(i)'], bug: 0, fix: 'for i in range(1, 6):', opts: ['for i in range(0, 5):', 'for i in range(5):'], why: 'range() stops before the end number.' },
    { say: 'This should print "pass".', code: ['score = 75', 'if score > 50', '    print("pass")'], bug: 1, fix: 'if score > 50:', opts: ['if score > 50;', 'if score => 50'], why: 'An if line must end with a colon.' },
    { say: 'This should print the last fruit.', code: ['fruits = ["apple", "kiwi"]', 'print(fruits[2])'], bug: 1, fix: 'print(fruits[1])', opts: ['print(fruits[-3])', 'print(fruits(1))'], why: 'Indexes start at 0, so the last of 2 items is [1].' },
  ],
  pro: [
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
  explorer: [
    ['Turn right ×2 makes Bugsy face the opposite way', true, 'Two quarter turns make a half turn.'],
    ['Turn left ×4 leaves Bugsy facing the same way', true, 'Four quarter turns is a full circle.'],
    ['Turn left, then Turn right changes direction', false, 'They cancel each other out.'],
    ['Repeat 3 × [Forward] equals Forward, Forward, Forward', true, 'A loop just repeats the steps.'],
    ['The order of steps does not matter', false, 'Programs run steps in order.'],
    ['Repeat 2 × [Forward, Forward] moves 4 squares', true, '2 × 2 = 4.'],
    ['Turn right ×3 faces the same way as Turn left ×1', true, 'Three rights make a left.'],
    ['A bug is a mistake in a program', true, 'And Bugsy helps you squash them!'],
    ['Computers guess what you meant if a step is missing', false, 'Computers only do exactly what you say.'],
    ['Repeat 0 × [Forward] moves 1 square', false, 'Zero repeats means it never runs.'],
    ['Turning moves Bugsy to a new square', false, 'Turning only changes direction.'],
    ['"If it rains, take an umbrella" is a condition', true, 'It only happens when something is true.'],
    ['Repeat 3 × [Turn right] faces the same way as before', false, 'Three rights is the same as one left.'],
    ['A loop can save you from writing the same step again and again', true, 'That is exactly what loops are for.'],
  ],
  builder: [
    ['len("code") == 4', true, '"code" has 4 letters.'],
    ['"5" + "5" == "10"', false, 'Adding strings joins them: "55".'],
    ['3 * "ab" == "ababab"', true, 'Multiplying a string repeats it.'],
    ['10 // 3 == 3', true, '// is floor division.'],
    ['type(3.0) == int', false, '3.0 is a float.'],
    ['bool("") == False', true, 'Empty strings are falsy.'],
    ['[1, 2] + [3] == [1, 2, 3]', true, '+ joins lists.'],
    ['"Hi"[0] == "H"', true, 'Index 0 is the first character.'],
    ['"Hi"[-1] == "H"', false, '-1 is the last character, "i".'],
    ['list(range(3)) == [1, 2, 3]', false, 'range(3) is 0, 1, 2.'],
    ['5 % 2 == 1', true, '% gives the remainder.'],
    ['2 ** 3 == 6', false, '2 ** 3 is 8.'],
    ['"a" in "cat"', true, '"cat" contains "a".'],
    ['len([]) == 0', true, 'An empty list has no items.'],
    ['int("7") + 1 == 8', true, 'int() turns "7" into 7.'],
    ['3 > 2 > 1', true, 'Python allows chained comparisons.'],
    ['"abc".upper() == "ABC"', true, 'upper() makes capitals.'],
    ['[3, 1, 2].sort() == [1, 2, 3]', false, 'sort() works in place and returns None.'],
    ['max([4, 9, 2]) == 9', true, 'max() finds the largest.'],
    ['0.1 + 0.2 == 0.3', false, 'Floating point gives 0.30000000000000004.'],
    ['"py" * 0 == ""', true, 'Zero copies is an empty string.'],
  ],
  pro: [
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
const BOSS_FOR = { explorer: ['easy', 'medium'], builder: ['easy', 'medium', 'hard'], pro: ['medium', 'hard', 'expert'] };

// mix a few bug exercises into the regular lessons
(function addBugsToLessons() {
  const add = (track, ui, li, bug) => UNITS[track][ui].lessons[li].ex.push({ type: 'bug', ...bug });
  add('explorer', 1, 0, BUGS.explorer[1]);
  add('builder', 0, 1, BUGS.builder[1]);
  add('builder', 1, 1, BUGS.builder[0]);
  add('builder', 2, 0, BUGS.builder[4]);
  add('pro', 0, 0, BUGS.pro[0]);
  add('pro', 1, 0, BUGS.pro[3]);
  add('pro', 2, 0, BUGS.pro[2]);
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
const RANK_GOAL = 10; // top 10% unlocks bespoke roles

// ---------- AI mock interview: questions with rubric points (feedback is rule-based in this prototype) ----------
const INTERVIEW = {
  builder: [
    { q: 'Tell me about a project you built and what you learned from it.', keys: ['built', 'learned', 'problem', 'team', 'result', 'python'] },
    { q: 'What is a variable, in your own words?', keys: ['store', 'value', 'name', 'memory', 'change'] },
    { q: 'When would you use a for loop instead of a while loop?', keys: ['repeat', 'list', 'known', 'condition', 'until', 'count'] },
    { q: 'What does an if / elif / else chain do?', keys: ['condition', 'check', 'order', 'first', 'true', 'else'] },
  ],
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
