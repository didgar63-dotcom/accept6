import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabaseAdmin'

export async function GET(req: Request) {
  const url = new URL(req.url)
  const level = url.searchParams.get('level') || undefined
  const country = url.searchParams.get('country') || undefined
  const lang = url.searchParams.get('language') || undefined
  const limit = Number(url.searchParams.get('limit') || 20)

  const sb = supabaseAdmin()
  let query = sb.from('programs').select('id, name, level, language, tuition_estimate, application_deadline, apply_url, conditional_flag, country, confidence_score').limit(limit)
  if (level) query = query.eq('level', level)
  if (country) query = query.eq('country', country)
  if (lang) query = query.eq('language', lang)

  const { data, error } = await query
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  const matches = (data || []).map((p: any) => ({ program_id: p.id, score: p.confidence_score ?? 0.7, program: p }))
  return NextResponse.json({ matches })
}
