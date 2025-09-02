import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabaseAdmin'
import { verifyJWT } from '@/lib/jwt'

export async function GET(req: Request) {
  const auth = req.headers.get('authorization') || ''
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : null
  const payload = verifyJWT(token || undefined)
  if (!payload?.sub) return NextResponse.json({ user: null, role: 'guest' })

  const sb = supabaseAdmin()
  const { data: users } = await sb.from('users').select('id,email,name').eq('id', payload.sub).limit(1)
  const { data: roles } = await sb.from('user_roles').select('role').eq('user_id', payload.sub).limit(1)
  return NextResponse.json({
    user: users?.[0] || { id: payload.sub },
    role: roles?.[0]?.role || 'user'
  })
}
