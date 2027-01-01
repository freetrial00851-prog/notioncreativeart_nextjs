import type { ReactNode } from 'react'
import { NIcon } from './NIcon'

/** A question or heading that opens. The text is in the page HTML either way. */
export function Fold({ title, open = false, id, children }: { title: ReactNode; id?: string; open?: boolean; children: ReactNode }) {
  return (
    <details className="n-q" id={id} open={open}>
      <summary>
        <span>{title}</span>
        <NIcon name="down" />
      </summary>
      <div>{children}</div>
    </details>
  )
}
