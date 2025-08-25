'use client'

import React from 'react'
import { VideoTaskProvider } from '@/lib/contexts/VideoTaskContext'
import GlobalVideoTaskManager from './global-video-task-manager'
import GlobalNotificationSystem from './global-notification-system'

interface AppLayoutProps {
  children: React.ReactNode
}

export default function AppLayout({ children }: AppLayoutProps) {
  return (
    <VideoTaskProvider>
      {children}
      <GlobalVideoTaskManager />
      <GlobalNotificationSystem />
    </VideoTaskProvider>
  )
}
