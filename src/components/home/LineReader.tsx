'use client'

import { useState } from 'react'

const PARTS = [
  ['Round 3:', 'The round you are on', 'Toys are worked in rounds, one on top of the other. A stitch marker shows where each round begins.'],
  ['(sc 1, inc)', 'What to do', 'Make one single crochet in the next stitch. Then make two in the stitch after it: that is an increase, written inc.'],
  ['× 6', 'How many times', 'Do everything inside the brackets six times, and you are back at the start of the round.'],
  ['(18)', 'How many stitches you should have', 'Count them. If you have 18, the round is right. If not, the mistake is in this round, so it is quick to fix.'],
] as const

/** One real pattern line that explains itself, part by part. */
export function LineReader() {
  const [i, setI] = useState(1)
  return (
    <div>
      <div className="n-line">
        {PARTS.map(([text], n) => (
          <button key={text} type="button" aria-pressed={n === i} onClick={() => setI(n)}>
            {text}
          </button>
        ))}
      </div>
      <div className="n-say" aria-live="polite">
        <h3>{PARTS[i][1]}</h3>
        <p>{PARTS[i][2]}</p>
      </div>
    </div>
  )
}
