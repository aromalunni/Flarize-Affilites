import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Flarize - Affiliate Portal',
  description: 'Solar affiliate management system',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body suppressHydrationWarning={true}>
        {children}
      </body>
    </html>
  )
}