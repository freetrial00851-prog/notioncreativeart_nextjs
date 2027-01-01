'use client'

import { useState } from 'react'

type Row = { yarn: string; flat: string; toy: string }

/** Pick a yarn and a project, and see a starting hook size. */
export function HookFinder({ rows }: { rows: Row[] }) {
  const [yarn, setYarn] = useState(2)
  const [toy, setToy] = useState(true)
  return (
    <form className="n-hf" onSubmit={(e) => e.preventDefault()}>
      <fieldset>
        <legend>Your yarn</legend>
        <div className="n-pk">
          {rows.map((r, i) => (
            <label key={r.yarn}>
              <input type="radio" name="finder-yarn" checked={yarn === i} onChange={() => setYarn(i)} />
              <span>{r.yarn}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend>You are making</legend>
        <div className="n-pk">
          <label>
            <input type="radio" name="finder-make" checked={toy} onChange={() => setToy(true)} />
            <span>A toy</span>
          </label>
          <label>
            <input type="radio" name="finder-make" checked={!toy} onChange={() => setToy(false)} />
            <span>Something flat</span>
          </label>
        </div>
      </fieldset>
      <p className="n-hr" aria-live="polite">
        <strong>{toy ? rows[yarn].toy : rows[yarn].flat}</strong>
        <span>{toy ? 'A smaller hook keeps the filling from showing.' : 'A starting point for blankets and scarves. Make a small test piece.'}</span>
      </p>
    </form>
  )
}
