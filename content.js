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
