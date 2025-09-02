'use client'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!)

export default function Home() {
  const [email, setEmail] = useState('')
  const [me, setMe] = useState<any>(null)

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setMe(data.user || null))
  }, [])

  const sendMagic = async () => {
    const url = process.env.NEXT_PUBLIC_SITE_URL || window.location.origin
    const { error } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: `${url}/auth/callback` } })
    alert(error ? error.message : 'لینک ورود ارسال شد — ایمیلت را چک کن.')
  }

  const logout = async () => {
    await supabase.auth.signOut()
    setMe(null)
  }

  return (
    <main className="grid gap-4">
      <div className="card">
        <h2 className="text-xl font-semibold mb-2">وضعیت اتصال</h2>
        <ul className="list-disc mr-5 space-y-1 text-sm opacity-90">
          <li>Next.js 14 + Tailwind</li>
          <li>Supabase Auth + DB + RLS-ready</li>
          <li>API: /api/matches ، /api/admin/programs ، /api/email/send ، /api/generate-sop ، /api/me</li>
        </ul>
      </div>

      <div className="card grid gap-2">
        <h3 className="font-semibold">ورود/ثبت‌نام</h3>
        {me ? (
          <div className="text-sm space-y-2">
            <div>وارد شدی: <code>{me.email}</code></div>
            <button className="btn" onClick={logout}>خروج</button>
          </div>
        ) : (
          <div className="grid gap-2">
            <input className="input" placeholder="you@example.com" value={email} onChange={e=>setEmail(e.target.value)} />
            <button className="btn" onClick={sendMagic}>ارسال لینک جادویی</button>
          </div>
        )}
        <div className="text-sm">
          پنل ادمین: <Link href="/admin">/admin</Link>
        </div>
      </div>
    </main>
  )
}
