import { NextResponse } from 'next/server'
import sgMail from '@sendgrid/mail'
import { supabaseAdmin } from '@/lib/supabaseAdmin'

export async function POST(req: Request) {
  const body = await req.json().catch(()=>null)
  if (!body) return NextResponse.json({ error: 'invalid json' }, { status: 400 })

  const { to, subject, text, application_id } = body
  if (!to || !subject || !text) return NextResponse.json({ error: 'missing fields' }, { status: 400 })

  if (process.env.EMAIL_PROVIDER !== 'sendgrid') {
    return NextResponse.json({ error: 'EMAIL_PROVIDER not configured' }, { status: 400 })
  }
  const key = process.env.SENDGRID_API_KEY
  const from = process.env.EMAIL_FROM
  if (!key || !from) return NextResponse.json({ error: 'missing SENDGRID_API_KEY/EMAIL_FROM' }, { status: 500 })

  sgMail.setApiKey(key)
  const msg = { to, from, subject, text }
  try {
    const resp = await sgMail.send(msg)
    const sb = supabaseAdmin()
    await sb.from('email_outbox').insert({
      application_id: application_id || null,
      from: from,
      to: to,
      subject: subject,
      body: text,
      status: 'sent',
      provider_message_id: resp?.[0]?.headers?.['x-message-id'] || null
    })
    return NextResponse.json({ ok: true })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'sendgrid error' }, { status: 500 })
  }
}
