'use client'

import { AuthProvider } from '@/context/AuthContext'
import IconFont from '@/components/admin/IconFont'

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return <AuthProvider><IconFont />{children}</AuthProvider>
}
