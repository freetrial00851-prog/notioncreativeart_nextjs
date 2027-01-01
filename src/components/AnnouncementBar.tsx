'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import {
  activeAnnouncementMessages,
  normalizeAnnouncements,
  shouldShowAnnouncementBar,
  type AnnouncementsContent,
} from '@/lib/types'

/** Message bar at the top. Shown only when the owner has switched it on in Admin. */
export function AnnouncementBar() {
  const [announcement, setAnnouncement] = useState<AnnouncementsContent | null>(null)
  const [messageIndex, setMessageIndex] = useState(0)

  useEffect(() => {
    supabase
      .from('site_settings')
      .select('value')
      .eq('key', 'announcements')
      .maybeSingle()
      .then(({ data }) => {
        setAnnouncement(normalizeAnnouncements(data?.value))
      })
  }, [])

  const cmsMessages = announcement ? activeAnnouncementMessages(announcement) : []
  const useCms = shouldShowAnnouncementBar(announcement) && cmsMessages.length > 0

  useEffect(() => {
    if (!useCms || cmsMessages.length <= 1) return
    const timer = setInterval(() => setMessageIndex((i) => (i + 1) % cmsMessages.length), 4000)
    return () => clearInterval(timer)
  }, [useCms, cmsMessages.length])

  const cmsText = useCms ? cmsMessages[messageIndex % cmsMessages.length] : null

  if (!cmsText) return null
  return (
    <div className="w-full bg-ink px-4 py-2.5 text-center text-[1rem] font-semibold text-white" role="status">
      <p key={messageIndex} className="mx-auto max-w-site truncate leading-snug animate-[fadeIn_0.4s_ease-out]">
        {cmsText}
      </p>
    </div>
  )
}
