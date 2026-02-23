import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Better than very',
  description: 'Find stronger alternatives to "very [adjective]"',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body suppressHydrationWarning>{children}</body>
    </html>
  )
}
