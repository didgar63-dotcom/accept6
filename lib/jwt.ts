import jwt from 'jsonwebtoken'
export function verifyJWT(token?: string) {
  if (!token) return null
  try {
    const secret = process.env.SUPABASE_JWT_SECRET
    if (!secret) return null
    return jwt.verify(token, secret) as any
  } catch { return null }
}
