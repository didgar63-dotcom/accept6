'use client'
import { useEffect, useState } from 'react'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!)

export default function AdminPage() {
  const [allowed, setAllowed] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const [out, setOut] = useState<string>('')

  useEffect(() => {
    (async () => {
      const { data } = await supabase.auth.getSession()
      const token = data.session?.access_token
      if (token) {
        const res = await fetch('/api/me', { headers: { Authorization: `Bearer ${token}` } })
        const j = await res.json()
        setAllowed(j.role === 'admin')
      }
    })()
  }, [])

  const uploadCSV = async () => {
    if (!file) return
    const text = await file.text()
    const { data } = await supabase.auth.getSession()
    const token = data.session?.access_token
    const res = await fetch('/api/admin/programs', {
      method: 'POST',
      headers: {
        'Content-Type': 'text/csv',
        'Authorization': `Bearer ${token || ''}`,
        'x-admin-key': (process.env.NEXT_PUBLIC_ADMIN_API_KEY as string) || ''
      },
      body: text
    })
    const j = await res.json()
    setOut(JSON.stringify(j, null, 2))
  }

  if (!allowed) {
    return (
      <main className="card">
        <h2 className="text-xl font-semibold mb-2">دسترسی ادمین لازم است</h2>
        <p className="opacity-70 text-sm">وارد شوید و نقش شما باید <code>admin</code> باشد.</p>
      </main>
    )
  }

  return (
    <main className="grid gap-4">
      <div className="card">
        <h2 className="text-xl font-semibold">پنل ادمین</h2>
        <p className="opacity-70 text-sm">CSV برنامه‌ها را آپلود کنید تا به جدول <code>programs</code> اضافه شود.</p>
      </div>
      <div className="card grid gap-2">
        <input type="file" accept=".csv" onChange={e=> setFile(e.target.files?.[0] || null)} />
        <button className="btn" onClick={uploadCSV}>درون‌ریزی CSV</button>
        <pre className="text-xs bg-black/30 p-2 rounded">{out}</pre>
      </div>
    </main>
  )
}
