import React from 'react'
import './styles.css'

export const metadata = {
  title: 'Community First Construction',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <main>{children}</main>
      </body>
    </html>
  )
}
