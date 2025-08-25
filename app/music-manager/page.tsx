"use client"

import { MusicManagerPage } from '@/components/music-manager-page'
import { useRouter } from 'next/navigation'

export default function MusicManagerRoute() {
  const router = useRouter()

  const handleBack = () => {
    router.back()
  }

  return <MusicManagerPage onBack={handleBack} />
}
