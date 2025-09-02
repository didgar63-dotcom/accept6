import './globals.css'
import React from 'react'

export const metadata = {
  title: 'دیدگر — MVP',
  description: 'پلتفرم پذیرش تحصیلی و SOP',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fa">
      <body>
        <div className="container">
          <header className="mb-6">
            <h1 className="text-2xl font-bold">دیدگر — MVP</h1>
            <p className="opacity-80">نسخه‌ی اولیه‌ی قابل دیپلوی روی Vercel + Supabase</p>
          </header>
          {children}
          <footer className="mt-10 opacity-60 text-sm">© {new Date().getFullYear()} Didgar</footer>
        </div>
      </body>
    </html>
  )
}
