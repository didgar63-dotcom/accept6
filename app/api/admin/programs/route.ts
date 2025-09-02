import { NextResponse } from 'next/server'
import { parse } from 'csv-parse/sync'
import { ProgramSchema } from '@/lib/zodSchemas'
import { supabaseAdmin } from '@/lib/supabaseAdmin'
import { verifyJWT } from '@/lib/jwt'

function isAuthorized(req: Request) {
  const key = process.env.ADMIN_API_KEY
  if (key && req.headers.get('x-admin-key') === key) return true
  const auth = req.headers.get('authorization') || ''
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : null
  const payload = verifyJWT(token || undefined)
  return payload?.role === 'service_role' || payload?.user_role === 'admin' || false
}

export async function POST(req: Request) {
  if (!isAuthorized(req)) return NextResponse.json({ error: 'unauthorized' }, { status: 401 })

  const contentType = req.headers.get('content-type') || ''
  let rows: any[] = []

  if (contentType.includes('text/csv')) {
    const text = await req.text()
    rows = parse(text, { columns: true, skip_empty_lines: true })
  } else if (contentType.includes('application/json')) {
    rows = await req.json()
  } else {
    return NextResponse.json({ error: 'Unsupported content-type' }, { status: 400 })
  }

  const valid: any[] = []
  const invalid: any[] = []
  for (const r of rows) {
    const parsed = ProgramSchema.safeParse(r)
    if (parsed.success) valid.push(parsed.data)
    else invalid.push({ row: r, issues: parsed.error.issues })
  }

  const sb = supabaseAdmin()
  const { data, error } = await sb.from('programs').insert(valid.map((v: any) => ({
    name: v.name,
    level: v.level,
    language: v.language,
    tuition_estimate: v.tuition_estimate,
    application_deadline: v.application_deadline,
    apply_url: v.apply_url,
    conditional_flag: v.conditional_flag,
    conditional_details: v.conditional_details,
    min_language_requirements: v.min_language_requirements,
    min_gpa: v.min_gpa,
    country: v.country,
    evidence_url: v.evidence_url,
    confidence_score: v.confidence_score
  }))).select('id')

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ inserted: data?.length || 0, invalid })
}

export async function GET(req: Request) {
  if (!isAuthorized(req)) return NextResponse.json({ error: 'unauthorized' }, { status: 401 })
  const sb = supabaseAdmin()
  const { data, error } = await sb.from('programs').select('*').limit(50)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ programs: data })
}
