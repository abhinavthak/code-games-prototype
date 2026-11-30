// Puzzle content for the three tracks. All sample content.
// Types: grid (blocks), slot (fill the blanks), choice (pick the answer).
// Grid directions: 0 up, 1 right, 2 down, 3 left. Coordinates are [x, y] from top-left.

const TRACKS = {
  explorer: { name: 'Explorer', who: 'School kids', sub: 'Learn to think like a programmer with blocks', lang: 'Blocks', dark: false },
  builder:  { name: 'Builder',  who: 'College students', sub: 'Learn Python basics one concept at a time', lang: 'Python', dark: false },
  pro:      { name: 'Pro',      who: 'Job seekers', sub: 'Practise interview-style problems and debugging', lang: 'Python', dark: true },
};

const UNITS = {
  explorer: [
    { id: 'seq', title: 'Sequences', icon: '→', levels: [
      { id: 'e1', type: 'grid', title: 'Reach the flag', prompt: 'Move the robot onto the green square.', start: [0, 4, 1], goal: [3, 4], walls: [], max: 6 },
      { id: 'e2', type: 'grid', title: 'Turn the corner', prompt: 'You will need to turn once.', start: [0, 4, 1], goal: [2, 2], walls: [[3, 4], [4, 3]], max: 8 },
      { id: 'e3', type: 'grid', title: 'Long way round', prompt: 'Go along the top, then down.', start: [0, 0, 1], goal: [4, 4], walls: [[1, 2], [2, 2], [3, 2], [1, 1]], max: 10 },
    ]},
    { id: 'turns', title: 'Turns and detours', icon: '↻', levels: [
      { id: 'e4', type: 'grid', title: 'Around the wall', prompt: 'A wall is in the way. Find a path around it.', start: [2, 4, 0], goal: [2, 0], walls: [[2, 2]], max: 12 },
      { id: 'e5', type: 'grid', title: 'Zig-zag', prompt: 'Step around the wall to reach the flag.', start: [0, 2, 1], goal: [4, 2], walls: [[2, 2]], max: 12 },
    ]},
  ],
  builder: [
    { id: 'vars', title: 'Variables', icon: 'x=', levels: [
      { id: 'b1', type: 'slot', title: 'Store a value', prompt: 'Store your age, then print it.', code: ['age = {0}', 'print({1})'], answers: ['18', 'age'], keys: ['18', 'age', '"age"', 'print'], output: '18' },
      { id: 'b2', type: 'slot', title: 'Join strings', prompt: 'Print the full name with a space in the middle.', code: ['first = "Riya"', 'last = "Shah"', 'full = first + {0} + last', 'print({1})'], answers: ['" "', 'full'], keys: ['" "', 'full', 'first', '"full"'], output: 'Riya Shah' },
    ]},
    { id: 'loops', title: 'Loops', icon: 'for', levels: [
      { id: 'b3', type: 'slot', title: 'Loop over a list', prompt: 'Print every fruit in the basket.', code: ['basket = ["apple", "kiwi"]', 'for fruit in {0}:', '    print({1})'], answers: ['basket', 'fruit'], keys: ['basket', 'fruit', '"fruit"', 'range'], output: 'apple\nkiwi' },
      { id: 'b4', type: 'slot', title: 'Count with range', prompt: 'Print 0, 1 and 2.', code: ['for i in {0}({1}):', '    print(i)'], answers: ['range', '3'], keys: ['range', 'len', '2', '3'], output: '0\n1\n2' },
      { id: 'b5', type: 'slot', title: 'Add it up', prompt: 'Add up all the numbers.', code: ['nums = [4, 5, 6]', 'total = {0}', 'for n in nums:', '    total {1} n', 'print(total)'], answers: ['0', '+='], keys: ['0', '1', '+=', '='], output: '15', alt: 'print(sum(nums))' },
    ]},
    { id: 'cond', title: 'Conditions', icon: 'if', levels: [
      { id: 'b6', type: 'slot', title: 'Pass or fail', prompt: 'Print "pass" when the score is 40 or more.', code: ['score = 55', '{0} score {1} 40:', '    print("pass")'], answers: ['if', '>='], keys: ['if', 'for', '>=', '<'], output: 'pass' },
    ]},
  ],
  pro: [
    { id: 'arr', title: 'Arrays', icon: '[ ]', levels: [
      { id: 'p1', type: 'choice', title: 'Predict the output', prompt: 'What does this print?', code: ['nums = [3, 1, 2]', 'nums.sort()', 'print(nums[-1])'], options: ['3', '2', '1', 'IndexError'], answer: '3' },
      { id: 'p2', type: 'slot', title: 'Find the largest', prompt: 'Fill the gaps so it returns the largest number.', code: ['def biggest(nums):', '    best = nums[0]', '    for n in nums:', '        if n {0} best:', '            best = n', '    return {1}'], answers: ['>', 'best'], keys: ['>', '<', 'best', 'n'], output: 'biggest([4, 9, 2]) → 9', alt: 'return max(nums)' },
      { id: 'p6', type: 'slot', title: 'Two sum', prompt: 'Return the indexes of two numbers that add up to target in one pass.', code: ['seen = {}', 'for i, x in enumerate(nums):', '    if target - x {0} seen:', '        return [seen[target - x], i]', '    seen[{1}] = i'], answers: ['in', 'x'], keys: ['in', 'not in', 'x', 'i'], output: 'nums=[2, 7, 11], target=9 → [0, 1]' },
    ]},
    { id: 'str', title: 'Strings', icon: '"s"', levels: [
      { id: 'p3', type: 'choice', title: 'Palindrome check', prompt: 'What does this print?', code: ['s = "racecar"', 'print(s == s[::-1])'], options: ['True', 'False', 'racecar', 'TypeError'], answer: 'True' },
      { id: 'p4', type: 'slot', title: 'Count vowels', prompt: 'Count the vowels in word.', code: ['count = 0', 'for ch in word:', '    if ch {0} "aeiou":', '        count += 1'], answers: ['in'], keys: ['in', '==', 'not', 'is'], output: 'word="python" → 1', alt: 'count = sum(ch in "aeiou" for ch in word)' },
    ]},
    { id: 'cx', title: 'Complexity', icon: 'O()', levels: [
      { id: 'p5', type: 'choice', title: 'Nested loops', prompt: 'What is the time complexity?', code: ['for i in range(n):', '    for j in range(n):', '        total += 1'], options: ['O(n)', 'O(n²)', 'O(log n)', 'O(1)'], answer: 'O(n²)' },
    ]},
  ],
};

const BOTS = {
  easy:   { name: 'Easy bot',   delta: -200, t: [38, 60], miss: 0.35 },
  medium: { name: 'Medium bot', delta: 0,    t: [24, 40], miss: 0.2 },
  hard:   { name: 'Hard bot',   delta: 150,  t: [15, 26], miss: 0.12 },
  expert: { name: 'Expert bot', delta: 300,  t: [9, 16],  miss: 0.06 },
};
const TRACK_BOTS = { explorer: ['easy', 'medium'], builder: ['easy', 'medium', 'hard'], pro: ['medium', 'hard', 'expert'] };

const PEOPLE = ['Aarav K', 'Diya M', 'Kabir S', 'Ananya R', 'Vihaan P', 'Ishita G', 'Arjun T', 'Meera N', 'Rohan D', 'Saanvi B', 'Kunal V', 'Tara J'];
