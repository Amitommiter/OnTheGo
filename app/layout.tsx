import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'OnTheGo — Learn by solving',
  description: 'A coding practice website designed to help you solve problems independently.',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
