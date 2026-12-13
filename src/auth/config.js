export function isProjectUrl(url) {
  return /^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/.test(url)
}

export function readConfig(env) {
  const url = env.VITE_SUPABASE_URL?.trim()
  const key = env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim()
  if (!isProjectUrl(url)) return null
  if (!/^sb_publishable_[A-Za-z0-9_-]+$/.test(key)) return null
  return { url, key }
}

// PKCE returns a query code. Never treat token fragments as navigation.
export function parseCallback(url) {
  const query = url.searchParams
  const fragment = new URLSearchParams(url.hash.slice(1))
  const fields = [
    'error',
    'error_code',
    'error_description',
    'access_token',
    'refresh_token',
    'token_hash',
  ]
  const failed = fields.some((field) => query.has(field) || fragment.has(field))
  if (!failed && !query.has('code') && !fragment.has('code')) return null
  const codes = query.getAll('code')
  return {
    path: url.pathname,
    code:
      !failed && !fragment.has('code') && codes.length === 1
        ? codes[0].trim()
        : '',
  }
}

export function validateSignup(password, confirmation) {
  if (password.length < 8) return 'Use at least 8 characters.'
  if (password !== confirmation) return 'Passwords must match.'
  return ''
}
