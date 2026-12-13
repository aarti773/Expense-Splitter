import { createClient } from '@supabase/supabase-js'
import { parseCallback, readConfig } from './config'

const config = readConfig(import.meta.env)
const callback = parseCallback(new URL(window.location.href))
if (callback) window.history.replaceState(null, '', callback.path)

export const supabase = config
  ? createClient(config.url, config.key, {
      auth: { flowType: 'pkce', detectSessionInUrl: false },
    })
  : null

// Exchange once, even when React Strict Mode mounts the gate twice.
async function finishConfirmation() {
  if (!callback || !supabase) return ''
  if (callback.code) {
    try {
      const { error } = await supabase.auth.exchangeCodeForSession(
        callback.code,
      )
      if (!error) return ''
    } catch {
      return 'Could not complete confirmation. Check your connection and try signing in.'
    }
  }
  return 'This confirmation link could not be used. Try signing in or request a new link.'
}

export const confirmation = finishConfirmation()
