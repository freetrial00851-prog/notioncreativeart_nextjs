/**
 * The guides as a course. Each lesson has short steps with a picture; the full article stays on the page under them.
 * Slugs must exist in lib/guides.ts. Used by server components only, so none of this reaches the browser bundle.
 */
export type Level = 'beginner' | 'intermediate' | 'advanced'
export type StepVisual =
  | { photo: string }
  | { hook: number; yarnOver?: boolean; newColor?: boolean }
  | { round: number }
  | { linePart: number }
  | { symbol: 'ch' | 'sc' | 'hdc' | 'dc' }
export type Step = { text: string; visual?: StepVisual }
export type Lesson = {
  name: string
  answer: string
  need: string
  parts: { title: string; steps: Step[] }[]
  /** "Your turn": what to try, and how to see that it worked. */
  turn: string
  check: string
  /** Article sections that say the same as the steps above. They are folded together on the page. */
  covered: RegExp
}
export type LookUp = { name: string; answer: string; /** Sections shown open. */ open: RegExp }

export const LEVELS: { id: Level; title: string; intro: string; done: string; groups: { title: string; slugs: string[] }[] }[] = [
  {
    id: "beginner",
    title: "Beginner",
    intro: "Your first stitches, then a whole toy.",
    done: "You now know every step of a simple toy.",
    groups: [
      {
        title: "First stitches",
        slugs: [
          "how-to-hold-yarn-and-hook-crochet",
          "how-to-slip-stitch-and-slip-knot",
          "how-to-single-crochet",
          "how-to-fasten-off-and-weave-in-ends",
        ],
      },
      {
        title: "First toy",
        slugs: [
          "how-to-make-a-magic-ring-crochet",
          "how-to-crochet-in-the-round",
          "invisible-decrease-amigurumi",
          "how-to-read-a-crochet-pattern",
          "safety-eyes-for-amigurumi",
          "how-to-stuff-and-assemble-amigurumi",
          "how-to-join-limbs-and-sew-on-parts-amigurumi",
        ],
      },
    ],
  },
  {
    id: "intermediate",
    title: "Intermediate",
    intro: "Taller stitches, colors and your first blanket.",
    done: "You can now plan a blanket and make granny squares.",
    groups: [
      {
        title: "Taller stitches and color",
        slugs: [
          "how-to-half-double-crochet",
          "how-to-double-crochet",
          "how-to-join-new-yarn-in-crochet",
          "how-to-change-colors-in-crochet",
          "granny-square-for-beginners",
          "simple-crochet-blanket-for-beginners",
        ],
      },
    ],
  },
  {
    id: "advanced",
    title: "Advanced",
    intro: "Read charts, and make things the size you want.",
    done: "That was the last lesson.",
    groups: [
      {
        title: "Charts, size and shape",
        slugs: [
          "how-to-read-crochet-symbols-and-charts",
          "crochet-gauge-swatch",
          "how-to-make-amigurumi-bigger-or-smaller",
          "make-amigurumi-sit-stand-or-pose",
        ],
      },
    ],
  },
]

export const LOOK_UP_GROUPS: { title: string; slugs: string[] }[] = [
  {
    title: "Before you start",
    slugs: [
      "how-to-crochet-for-beginners",
      "what-is-amigurumi",
      "basic-crochet-stitches-for-beginners",
      "crochet-vs-knitting",
      "left-handed-crochet-guide",
    ],
  },
  {
    title: "Yarn and hooks",
    slugs: [
      "crochet-hook-sizes-chart",
      "yarn-weight-chart",
      "how-to-read-yarn-labels",
      "best-yarn-for-amigurumi",
      "how-much-yarn-for-amigurumi",
    ],
  },
  {
    title: "Patterns and terms",
    slugs: [
      "crochet-abbreviations-us-vs-uk",
      "uk-to-us-crochet-terms-conversion",
      "crochet-skill-levels-explained",
      "what-is-in-a-pdf-crochet-pattern",
    ],
  },
  {
    title: "Better toys",
    slugs: [
      "amigurumi-face-placement-and-expression",
      "how-to-embroider-faces-on-amigurumi",
      "amigurumi-stuffing-fiberfill-and-alternatives",
      "amigurumi-sizes-mini-small-plush",
      "front-loop-only-and-back-loop-only-crochet",
      "yarn-over-vs-yarn-under-amigurumi",
    ],
  },
  {
    title: "Fixing and care",
    slugs: [
      "how-to-fix-mistakes-in-crochet",
      "how-to-block-crochet",
      "how-to-wash-crochet-and-amigurumi",
    ],
  },
]

export const LESSONS: Record<string, Lesson> = {
  "how-to-hold-yarn-and-hook-crochet": {
    name: "How to hold a crochet hook and yarn",
    answer: "Hold the hook like a pencil or like a knife. Both are right.",
    need: "a hook and some smooth yarn.",
    parts: [
      {
        title: "Hold the hook",
        steps: [
          { text: "Pencil grip: thumb and finger on the flat part, the handle over your hand.", visual: { photo: "hold-01" } },
          { text: "Knife grip: your palm over the handle, your thumb on the flat part.", visual: { photo: "hold-02" } },
          { text: "Keep the one that feels easier. You can change later." },
        ],
      },
      {
        title: "Hold the yarn",
        steps: [
          { text: "Run the yarn under your last three fingers and over your index finger.", visual: { photo: "hold-03" } },
          { text: "Lift that finger to tighten the yarn. Lower it to let more through." },
        ],
      },
    ],
    turn: "Hold the hook and yarn for one minute, and move the finger up and down.",
    check: "The yarn should slide without jumping. If your knuckles go white, loosen your hand.",
    covered: /pencil grip|knife grip|method 1/i,
  },
  "how-to-slip-stitch-and-slip-knot": {
    name: "How to make a slip knot and a slip stitch",
    answer: "The slip knot puts the first loop on your hook. The slip stitch joins and moves along.",
    need: "a hook and yarn with a 15 cm (6 in) tail.",
    parts: [
      {
        title: "Slip knot",
        steps: [
          { text: "Cross the yarn over itself to make a loop, with the ball end on top." },
          { text: "Reach through the loop and catch the ball end of the yarn.", visual: { photo: "sk-01" } },
          { text: "Pull it through to make a new loop, and put that loop on your hook." },
          { text: "Hold the tail and pull the ball end until the loop fits the hook.", visual: { photo: "sk-02" } },
        ],
      },
      {
        title: "Slip stitch, for later",
        steps: [
          { text: "Put the hook under the V of the stitch.", visual: { hook: 1 } },
          { text: "Yarn over.", visual: { hook: 1, yarnOver: true } },
          { text: "Pull through the stitch and through the loop on your hook, in one move.", visual: { photo: "ss-01" } },
        ],
      },
    ],
    turn: "Make five slip knots, one after the other.",
    check: "Each loop should slide along the hook without falling off.",
    covered: /^how to make/i,
  },
  "how-to-single-crochet": {
    name: "How to single crochet (sc)",
    answer: "Pull up one loop, then pull through both. That is the whole stitch.",
    need: "yarn, a 5 mm hook and a slip knot on it.",
    parts: [
      {
        title: "Make a chain first",
        steps: [
          { text: "Yarn over and pull it through the loop on your hook. That is one chain.", visual: { hook: 1, yarnOver: true } },
          { text: "Make 21 chains. Do not count the loop on your hook.", visual: { photo: "sc-02" } },
        ],
      },
      {
        title: "The first row",
        steps: [
          { text: "Skip the chain next to the hook. Go into the second one.", visual: { hook: 1 } },
          { text: "Yarn over and pull it back through. You have 2 loops.", visual: { photo: "sc-04" } },
          { text: "Yarn over again.", visual: { hook: 2, yarnOver: true } },
          { text: "Pull through both loops. That is one single crochet.", visual: { hook: 1 } },
          { text: "Make one in every chain. You end with 20 stitches." },
        ],
      },
      {
        title: "The next row",
        steps: [
          { text: "Chain 1 and turn your work around." },
          { text: "Go under the V of the first stitch and make a single crochet.", visual: { photo: "sc-03" } },
          { text: "Make one in every stitch, up to the last V.", visual: { photo: "sc-05" } },
        ],
      },
    ],
    turn: "Make ten rows of 20 stitches.",
    check: "Count the Vs on top of each row. If there are 20 every time, your edges will be straight.",
    covered: /^step \d|what you need/i,
  },
  "how-to-fasten-off-and-weave-in-ends": {
    name: "How to fasten off and weave in ends",
    answer: "Cut the yarn, pull it through the last loop, then hide the tail.",
    need: "scissors and a yarn needle.",
    parts: [
      {
        title: "Fasten off",
        steps: [
          { text: "Cut the yarn, leaving a 15 cm (6 in) tail. Leave more if you will sew with it." },
          { text: "Yarn over with the cut end.", visual: { hook: 1, yarnOver: true } },
          { text: "Pull the end all the way through the loop, and tighten it.", visual: { photo: "fo-01" } },
        ],
      },
      {
        title: "Hide the tail",
        steps: [
          { text: "Thread the tail on the needle and turn to the back of the work." },
          { text: "Run the needle through 4 to 6 stitches in a straight line.", visual: { photo: "fo-02" } },
          { text: "Go back the other way through 3 or 4 stitches, so it cannot slip out." },
          { text: "On a toy, push the needle through the body instead.", visual: { photo: "fo-03" } },
          { text: "Cut the tail close to the fabric." },
        ],
      },
    ],
    turn: "Finish the square you made in the last lesson.",
    check: "Stretch it gently. No tail should come out.",
    covered: /how to fasten off,|ends in flat|what you need/i,
  },
  "how-to-make-a-magic-ring-crochet": {
    name: "How to make a magic ring",
    answer: "A loop you can pull shut, so a toy starts with no hole in the middle.",
    need: "yarn, a hook and a stitch marker.",
    parts: [
      {
        title: "Make the ring",
        steps: [
          { text: "Wrap the yarn around two fingers so it crosses in an X.", visual: { photo: "mr-01" } },
          { text: "Slide the hook under the first strand, catch the second and pull it through." },
          { text: "Chain 1 to hold the ring. Then slide it off your fingers.", visual: { hook: 1, yarnOver: true } },
        ],
      },
      {
        title: "Fill it and close it",
        steps: [
          { text: "Make 6 single crochet into the ring, over both strands.", visual: { photo: "mr-04" } },
          { text: "Pull the tail until the hole closes.", visual: { photo: "mr-05" } },
        ],
      },
    ],
    turn: "Make a ring with 6 stitches, and close it.",
    check: "You should count 6 Vs around the edge and see no hole in the middle.",
    covered: /step by step|what you need/i,
  },
  "how-to-crochet-in-the-round": {
    name: "How to crochet in the round",
    answer: "Add 6 stitches in every round, and the circle lies flat.",
    need: "a magic ring with 6 single crochet, and a stitch marker.",
    parts: [
      {
        title: "Make a flat circle",
        steps: [
          { text: "Round 1 is your ring of 6 stitches. Do not turn the work.", visual: { round: 1 } },
          { text: "Round 2: make 2 stitches in every stitch. Count 12.", visual: { round: 2 } },
          { text: "Round 3: 1 stitch, then 2 in the next. Repeat 6 times. Count 18.", visual: { round: 3 } },
          { text: "Put the marker in the first stitch of each round, and move it up as you go." },
        ],
      },
      {
        title: "Turn it into a toy shape",
        steps: [
          { text: "Stop adding stitches. Make 1 in every stitch, and the sides begin to rise." },
        ],
      },
    ],
    turn: "Make a circle of 3 rounds.",
    check: "With 18 stitches it lies flat on the table.",
    covered: /how a circle begins/i,
  },
  "invisible-decrease-amigurumi": {
    name: "How to do an invisible decrease",
    answer: "Turn two stitches into one, using only their front loops.",
    need: "a round of single crochet to work on.",
    parts: [
      {
        title: "Invisible decrease",
        steps: [
          { text: "Find the front loop of the next two stitches. It is the strand nearest to you." },
          { text: "Put the hook into the first front loop.", visual: { hook: 2 } },
          { text: "Put it into the second front loop as well.", visual: { hook: 3 } },
          { text: "Yarn over and pull through both front loops. 2 loops are left.", visual: { hook: 2 } },
          { text: "Yarn over and pull through both. Two stitches are now one.", visual: { hook: 1 } },
        ],
      },
    ],
    turn: "On a round of 18, make 1 single crochet and 1 decrease, 6 times.",
    check: "You should have 12 stitches, and no gaps along the round.",
    covered: /^the invisible decrease/i,
  },
  "how-to-read-a-crochet-pattern": {
    name: "How to read a crochet pattern",
    answer: "Every line says where you are, what to do, and how many stitches you should have.",
    need: "any pattern with rounds.",
    parts: [
      {
        title: "Read one line",
        steps: [
          { text: "“Rnd 3” is the round you are on.", visual: { linePart: 0 } },
          { text: "“(sc 1, inc)” is what to do: 1 single crochet, then 2 in the next stitch.", visual: { linePart: 1 } },
          { text: "“x 6” means do the part in brackets six times.", visual: { linePart: 2 } },
          { text: "“(18)” is how many stitches you have at the end. Count them.", visual: { linePart: 3 } },
        ],
      },
    ],
    turn: "Read this line: Rnd 4: (sc 2, inc) x 6 (24).",
    check: "Two single crochet, then an increase, six times. You end with 24 stitches.",
    covered: /^3\. read/i,
  },
  "safety-eyes-for-amigurumi": {
    name: "How to put in safety eyes",
    answer: "Push the eye in from outside, and press the washer on from inside.",
    need: "two eyes with washers, and a head that is still open.",
    parts: [
      {
        title: "Fit the eyes",
        steps: [
          { text: "Keep the head open, so your fingers can reach inside." },
          { text: "Push the post of each eye between two stitches. Do not press the washer on yet." },
          { text: "Look from the front. Count the stitches between the eyes, and move them if you need to." },
          { text: "Hold the eye and press the washer on from inside, flat side to the fabric." },
          { text: "Push until it clicks. The eye should not turn." },
        ],
      },
    ],
    turn: "Place both eyes, and look at the face before you lock them.",
    check: "They sit in the same round, and neither one turns. For a child under 3, embroider the eyes instead.",
    covered: /how to fit/i,
  },
  "how-to-stuff-and-assemble-amigurumi": {
    name: "How to stuff and close amigurumi",
    answer: "Use small pieces of filling, then close the hole like a drawstring bag.",
    need: "fiberfill and a yarn needle.",
    parts: [
      {
        title: "Stuff it",
        steps: [
          { text: "Pull the filling apart into small, loose pieces." },
          { text: "Fill the edges first, then the middle." },
          { text: "Add more until the shape is firm, but no filling shows between the stitches." },
        ],
      },
      {
        title: "Close the hole",
        steps: [
          { text: "Cut a 15 to 20 cm tail, pull it through the last loop, and thread the needle." },
          { text: "Go through the front loop of each stitch around the hole." },
          { text: "Pull the tail tight, and the hole closes." },
          { text: "Push the needle through the body and cut the yarn close.", visual: { photo: "/guides/how-to-fasten-off-and-weave-in-ends/fo-03.webp" } },
        ],
      },
    ],
    turn: "Stuff and close a small ball.",
    check: "Press it. It should spring back and have no lumps.",
    covered: /^step [12]/i,
  },
  "how-to-join-limbs-and-sew-on-parts-amigurumi": {
    name: "How to sew on arms, legs and ears",
    answer: "Pin every part first. Sew when both sides match.",
    need: "pins, a yarn needle and the long tails on your parts.",
    parts: [
      {
        title: "Pin",
        steps: [
          { text: "Pin one arm, then the other at the same height." },
          { text: "Count the rounds down from the neck on each side. The numbers should match." },
          { text: "Look from the front, from above and from behind." },
        ],
      },
      {
        title: "Sew",
        steps: [
          { text: "Thread the tail, and bring the needle up through the body beside the part." },
          { text: "Go through the next stitch of the part, then back into the body one stitch along." },
          { text: "Sew all the way around, then once more." },
          { text: "Hide the end inside the body." },
        ],
      },
    ],
    turn: "Pin and sew one part.",
    check: "Tug it gently. It should not move.",
    covered: /^pin before|step by step/i,
  },
  "how-to-half-double-crochet": {
    name: "How to half double crochet (hdc)",
    answer: "Yarn over first, then pull through three loops at once.",
    need: "yarn, a 5 mm hook and a chain of 22.",
    parts: [
      {
        title: "The stitch",
        steps: [
          { text: "Yarn over before you go in.", visual: { hook: 1, yarnOver: true } },
          { text: "Go into the third chain from the hook.", visual: { hook: 2 } },
          { text: "Yarn over and pull it back through. You have 3 loops.", visual: { photo: "hdc-01" } },
          { text: "Yarn over and pull through all 3.", visual: { hook: 1 } },
        ],
      },
      {
        title: "The rows",
        steps: [
          { text: "Make one in every chain. You end with 20 stitches." },
          { text: "Chain 2, turn, and start in the first stitch." },
          { text: "Keep going to the last stitch of the row.", visual: { photo: "hdc-03" } },
        ],
      },
    ],
    turn: "Make six rows of 20 stitches.",
    check: "The rows are a little taller than single crochet, and the edges stay straight.",
    covered: /how to make a half|first row|turning and/i,
  },
  "how-to-double-crochet": {
    name: "How to double crochet (dc)",
    answer: "Yarn over first, then pull through two loops, twice.",
    need: "yarn, a 5 mm hook and a chain of 23.",
    parts: [
      {
        title: "The stitch",
        steps: [
          { text: "Yarn over before you go in.", visual: { hook: 1, yarnOver: true } },
          { text: "Go into the fourth chain from the hook.", visual: { hook: 2 } },
          { text: "Yarn over and pull it back through. You have 3 loops.", visual: { photo: "dc-02" } },
          { text: "Yarn over and pull through 2 loops. 2 are left.", visual: { hook: 2 } },
          { text: "Yarn over and pull through the last 2.", visual: { hook: 1 } },
        ],
      },
      {
        title: "The rows",
        steps: [
          { text: "Make one in every chain. With the skipped chains, that is 21 stitches." },
          { text: "Chain 3 and turn. This counts as the first stitch of the new row." },
          { text: "Skip the first stitch, and work into the second." },
          { text: "Put the last stitch into the top of the turning chain.", visual: { photo: "dc-04" } },
        ],
      },
    ],
    turn: "Make five rows of 21 stitches.",
    check: "Count the turning chain as a stitch. The sides should run straight up.",
    covered: /how to make a double|first row|turning and/i,
  },
  "how-to-join-new-yarn-in-crochet": {
    name: "How to join a new ball of yarn",
    answer: "Finish the last stitch with the new yarn. No knot is needed.",
    need: "your work and the new ball.",
    parts: [
      {
        title: "Join with the last stitch",
        steps: [
          { text: "Start a single crochet with the old yarn, and stop with 2 loops on the hook.", visual: { hook: 2 } },
          { text: "Let the old yarn go. Leave a 10 cm (4 in) tail." },
          { text: "Yarn over with the new yarn, leaving a tail of the same length.", visual: { hook: 2, yarnOver: true } },
          { text: "Pull it through both loops, and carry on.", visual: { hook: 1, newColor: true } },
          { text: "Hold both tails along the top and work over them, or weave them in later." },
        ],
      },
    ],
    turn: "Join a new ball in the middle of a row.",
    check: "The new stitch looks the same as its neighbours, and both tails hang at the back.",
    covered: /^method 1/i,
  },
  "how-to-change-colors-in-crochet": {
    name: "How to change colors in crochet",
    answer: "Change one step early: the last pull of the old stitch uses the new color.",
    need: "two colors of the same yarn.",
    parts: [
      {
        title: "Change the color",
        steps: [
          { text: "Start the last stitch of the old color. Stop with 2 loops on the hook.", visual: { hook: 2 } },
          { text: "Drop the old yarn to the back, with a 10 cm (4 in) tail." },
          { text: "Yarn over with the new color.", visual: { hook: 2, yarnOver: true } },
          { text: "Pull it through both loops. The loop on your hook is the new color.", visual: { hook: 1, newColor: true } },
          { text: "Carry on with the new color." },
        ],
      },
    ],
    turn: "Make two rows in each color, four times.",
    check: "Every stripe starts clean, with no old color in its first stitch.",
    covered: /step by step|key idea/i,
  },
  "granny-square-for-beginners": {
    name: "How to crochet a granny square",
    answer: "Groups of three double crochet, with a gap at each corner.",
    need: "yarn, a hook that suits it, and double crochet.",
    parts: [
      {
        title: "Round 1",
        steps: [
          { text: "Chain 4 and join with a slip stitch to make a ring." },
          { text: "Chain 3. It counts as the first double crochet. Add 2 more into the ring." },
          { text: "Chain 2 for the corner, then make 3 double crochet into the ring." },
          { text: "Do the last step two more times. You have 4 groups." },
          { text: "Chain 2, and join to the top of the first chain 3." },
        ],
      },
      {
        title: "Round 2",
        steps: [
          { text: "Slip stitch over to the first corner gap." },
          { text: "In that gap make 3 double crochet, chain 2, 3 double crochet. Your first chain 3 counts as one." },
          { text: "Chain 1, and do the same in the next three corners." },
          { text: "Chain 1, and join." },
        ],
      },
    ],
    turn: "Make a square of two rounds.",
    check: "It has 4 corners, and each corner holds two groups of three.",
    covered: /^round 1|^round 2|what you need/i,
  },
  "simple-crochet-blanket-for-beginners": {
    name: "How to crochet a simple blanket",
    answer: "One stitch, straight rows. A small swatch tells you how many to chain.",
    need: "yarn, a hook and a small test square.",
    parts: [
      {
        title: "Work out your chain",
        steps: [
          { text: "Count how many stitches fit in 10 cm of your test square. Say it is 14." },
          { text: "Choose the width. Say 100 cm, which is ten times 10 cm." },
          { text: "Multiply: 10 x 14 is 140 stitches." },
          { text: "Add 1 chain for single crochet, so you chain 141." },
        ],
      },
      {
        title: "Make it",
        steps: [
          { text: "Single crochet row after row, and count 140 at the end of each one." },
          { text: "Stop when it is long enough, and hide the ends." },
        ],
      },
    ],
    turn: "Make the test square and work out your own chain.",
    check: "Width in cm, divided by 10, times your stitches, plus 1.",
    covered: /work out your/i,
  },
  "how-to-read-crochet-symbols-and-charts": {
    name: "How to read a crochet chart",
    answer: "Each symbol is one stitch. Rows start at the bottom, rounds start in the middle.",
    need: "a chart and its key.",
    parts: [
      {
        title: "A chart in rows",
        steps: [
          { text: "Find the row of ovals at the bottom. Those are the chains.", visual: { symbol: "ch" } },
          { text: "Read row 1 from right to left." },
          { text: "Turn your work, and read row 2 from left to right." },
          { text: "Look for the small row numbers at the side if you get lost." },
        ],
      },
      {
        title: "The symbols you meet most",
        steps: [
          { text: "An oval is a chain.", visual: { symbol: "ch" } },
          { text: "A cross is a single crochet.", visual: { symbol: "sc" } },
          { text: "A T is a half double crochet.", visual: { symbol: "hdc" } },
          { text: "A T with one line across is a double crochet.", visual: { symbol: "dc" } },
        ],
      },
    ],
    turn: "Read the small chart at the top of this page.",
    check: "It is a magic ring with rounds of 6, 12 and 18 stitches.",
    covered: /chart of rows/i,
  },
  "crochet-gauge-swatch": {
    name: "How to make a gauge swatch",
    answer: "A test square that shows whether your piece will come out the right size.",
    need: "the yarn and hook from your pattern, and a ruler.",
    parts: [
      {
        title: "Make it",
        steps: [
          { text: "Crochet a square of at least 15 cm (6 in), in the stitch from your pattern." },
          { text: "Wash it and dry it flat, the way you will wash the finished piece." },
        ],
      },
      {
        title: "Measure it",
        steps: [
          { text: "Lay it flat, and do not stretch it." },
          { text: "Count the stitches in 10 cm, away from the edges." },
          { text: "Count the rows in 10 cm the same way." },
          { text: "Too many stitches: take a bigger hook. Too few: take a smaller one." },
        ],
      },
    ],
    turn: "Measure a square you have already made.",
    check: "Compare your number with the gauge in the pattern.",
    covered: /how to make a swatch|how to measure/i,
  },
  "how-to-make-amigurumi-bigger-or-smaller": {
    name: "How to make amigurumi bigger or smaller",
    answer: "Keep the pattern. Change the yarn, and the hook with it.",
    need: "your pattern and a different yarn.",
    parts: [
      {
        title: "Change the size",
        steps: [
          { text: "Thicker yarn and a bigger hook make a bigger toy. Thinner yarn makes a smaller one." },
          { text: "Make a small test piece. No filling should show through." },
        ],
      },
      {
        title: "Estimate the new size",
        steps: [
          { text: "Count your stitches in 10 cm, and find the same number for the pattern." },
          { text: "Divide the pattern’s number by yours." },
          { text: "Multiply the size in the pattern by the result." },
        ],
      },
    ],
    turn: "Work out one toy: the pattern has 20 stitches in 10 cm, you have 10, and the toy is 15 cm tall.",
    check: "20 divided by 10 is 2, so yours comes out about 30 cm tall.",
    covered: /how to estimate/i,
  },
  "make-amigurumi-sit-stand-or-pose": {
    name: "How to make amigurumi sit or stand",
    answer: "Firm filling, a flat bottom, and legs pinned before you sew.",
    need: "pins and the parts of your toy.",
    parts: [
      {
        title: "Make it sit",
        steps: [
          { text: "Stuff the bottom of the body firmly." },
          { text: "Press the bottom flat with your hand." },
          { text: "Pin the legs pointing forward, at the same height." },
          { text: "Let go. If it falls, move the legs a round or two and try again." },
          { text: "Sew when it sits without your hand." },
        ],
      },
    ],
    turn: "Pin the legs and let go.",
    check: "The head sits over the body, and the toy does not lean.",
    covered: /^pin before/i,
  },
}

export const LOOK_UPS: Record<string, LookUp> = {
  "how-to-crochet-for-beginners": {
    name: "How to crochet for beginners",
    answer: "You need one ball of smooth yarn, a 5 mm hook and about a week of short practice.",
    open: /what to buy|seven-day/i,
  },
  "what-is-amigurumi": {
    name: "What is amigurumi?",
    answer: "Small stuffed toys made with yarn, usually crocheted in rounds.",
    open: /meaning|basic skills/i,
  },
  "basic-crochet-stitches-for-beginners": {
    name: "Basic crochet stitches",
    answer: "Five stitches cover most beginner patterns: chain, slip stitch, single, half double and double crochet.",
    open: /at a glance/i,
  },
  "crochet-vs-knitting": {
    name: "Crochet or knitting?",
    answer: "Crochet uses one hook and one loop at a time. Knitting uses two needles and a whole row of loops.",
    open: /side by side/i,
  },
  "left-handed-crochet-guide": {
    name: "Left-handed crochet",
    answer: "Hold the hook in your left hand and work the other way. Most written patterns need no change.",
    open: /how to hold|need to flip/i,
  },
  "crochet-hook-sizes-chart": {
    name: "Crochet hook sizes chart",
    answer: "Go by the millimeters. US letters and numbers can differ between brands.",
    open: /^crochet hook sizes chart|yarn weight|amigurumi are smaller/i,
  },
  "yarn-weight-chart": {
    name: "Yarn weight chart",
    answer: "The number says how thick the yarn is, from 0 (lace) to 7 (jumbo).",
    open: /chart, 0/i,
  },
  "how-to-read-yarn-labels": {
    name: "How to read a yarn label",
    answer: "Check four things: thickness, fiber, length and dye lot.",
    open: /everything on/i,
  },
  "best-yarn-for-amigurumi": {
    name: "Best yarn for amigurumi",
    answer: "Smooth, tightly twisted yarn. Cotton gives crisp stitches, acrylic is softer.",
    open: /fibers compared/i,
  },
  "how-much-yarn-for-amigurumi": {
    name: "How much yarn for amigurumi",
    answer: "It depends on the size and the yarn. These are rough amounts for medium weight.",
    open: /rough yarn/i,
  },
  "crochet-abbreviations-us-vs-uk": {
    name: "Crochet abbreviations",
    answer: "Check US or UK first. The same word can mean a different stitch.",
    open: /stitch names|common abbrev/i,
  },
  "uk-to-us-crochet-terms-conversion": {
    name: "UK to US crochet terms",
    answer: "UK double crochet is US single crochet. Most of the others move up by one in the same way.",
    open: /full uk/i,
  },
  "crochet-skill-levels-explained": {
    name: "Crochet skill levels",
    answer: "No one measures them, so look at the stitches and the number of parts too.",
    open: /four labels|already do/i,
  },
  "what-is-in-a-pdf-crochet-pattern": {
    name: "What is a PDF crochet pattern?",
    answer: "Written instructions in a file. You download it, then print it or read it on a screen.",
    open: /print it|usual parts/i,
  },
  "amigurumi-face-placement-and-expression": {
    name: "Where to place an amigurumi face",
    answer: "Low and wide looks young. High and close looks alert.",
    open: /eye spacing|test the face/i,
  },
  "how-to-embroider-faces-on-amigurumi": {
    name: "How to embroider an amigurumi face",
    answer: "Mark the face with pins, then sew it with a few simple stitches.",
    open: /place the eyes|four stitches/i,
  },
  "amigurumi-stuffing-fiberfill-and-alternatives": {
    name: "Best stuffing for amigurumi",
    answer: "Polyester fiberfill suits most toys: it is light, soft and dries fairly quickly.",
    open: /comparing|how much/i,
  },
  "amigurumi-sizes-mini-small-plush": {
    name: "Amigurumi size guide",
    answer: "From a charm of about 4 cm to a plush of 30 cm or more.",
    open: /at a glance/i,
  },
  "front-loop-only-and-back-loop-only-crochet": {
    name: "Front loop only and back loop only",
    answer: "FLO is the strand nearest to you. BLO is the one behind it.",
    open: /how to work/i,
  },
  "yarn-over-vs-yarn-under-amigurumi": {
    name: "Yarn over or yarn under?",
    answer: "Patterns mean yarn over. Yarn under is optional, and often a little tighter.",
    open: /two stitches differ|how to try/i,
  },
  "how-to-fix-mistakes-in-crochet": {
    name: "How to fix crochet mistakes",
    answer: "Take the hook out and pull the yarn. Stop just before the mistake, and start again there.",
    open: /rip back|find out|missed|common/i,
  },
  "how-to-block-crochet": {
    name: "How to block crochet",
    answer: "Wet it, shape it, and let it dry flat.",
    open: /wet blocking|by fiber/i,
  },
  "how-to-wash-crochet-and-amigurumi": {
    name: "How to wash crochet and amigurumi",
    answer: "Cool water, mild soap, no wringing. Read the yarn label first.",
    open: /hand wash|care symbols/i,
  },
}

/** Lesson slugs of a level, in order. */
export const levelSlugs = (l: (typeof LEVELS)[number]) => l.groups.flatMap((g) => g.slugs)

/** Every lesson in order, with its level and its number inside that level. */
export const COURSE = LEVELS.flatMap((level) => levelSlugs(level).map((slug, i) => ({ slug, level, number: i + 1 })))

/** Starting hook sizes for each yarn: first for flat pieces, then for toys. */
export const HOOK_FINDER = [
  { yarn: 'Fingering', flat: '2.25 to 3.5 mm', toy: '1.5 to 2.5 mm' },
  { yarn: 'Sport or DK', flat: '3.5 to 5.0 mm', toy: '2.5 to 3.25 mm' },
  { yarn: 'Worsted', flat: '5.0 to 6.5 mm', toy: '3.25 to 4.0 mm' },
  { yarn: 'Chunky', flat: '6.5 to 9.0 mm', toy: '4.5 to 5.5 mm' },
]
