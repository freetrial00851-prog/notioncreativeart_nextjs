import { buildMetadata } from '@/lib/seo'
import { Unsubscribe } from '@/views/Unsubscribe'

export const metadata = buildMetadata({
  title: 'Unsubscribe',
  description: 'Stop receiving the Notion Creative Art newsletter.',
  path: '/unsubscribe',
  noIndex: true,
})

export default function UnsubscribePage() {
  return <Unsubscribe />
}
