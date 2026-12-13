import assert from 'node:assert/strict'
import test from 'node:test'
import {
  isProjectUrl,
  parseCallback,
  readConfig,
  validateSignup,
} from '../src/auth/config.js'

test('missing or unsupported configuration keeps auth disabled', () => {
  assert.equal(readConfig({}), null)
  assert.equal(
    readConfig({
      VITE_SUPABASE_URL: 'https://project.supabase.co',
      VITE_SUPABASE_PUBLISHABLE_KEY: 'invalid',
    }),
    null,
  )
})

test('only accepts hosted HTTPS project origins', () => {
  assert.ok(isProjectUrl('https://project.supabase.co'))
  for (const url of [
    'http://project.supabase.co',
    'https://project.supabase.co.example.org',
    'https://project.supabase.co/path',
  ])
    assert.equal(isProjectUrl(url), false)
})

test('ordinary dashboard links survive callback processing', () => {
  for (const page of ['dashboard', 'expenses', 'groups', 'balances']) {
    assert.equal(parseCallback(new URL(`https://example.org/#${page}`)), null)
  }
})

test('confirmation exchange keeps only the current path and a single code', () => {
  assert.deepEqual(
    parseCallback(
      new URL(
        'https://example.org/app/?code=one&next=https://example.net#groups',
      ),
    ),
    { path: '/app/', code: 'one' },
  )
})

test('ambiguous, failed or implicit redirects cannot start exchange', () => {
  for (const suffix of [
    '?code=one&code=two',
    '?code=',
    '?error=denied&code=one',
    '#error_description=expired',
    '#access_token=',
    '#refresh_token=',
    '#code=one',
  ]) {
    assert.deepEqual(parseCallback(new URL(`https://example.org/${suffix}`)), {
      path: '/',
      code: '',
    })
  }
})

test('signup checks length and preserves significant whitespace', () => {
  const input = `${' '.repeat(7)}x`
  assert.ok(validateSignup(input.slice(1), input.slice(1)))
  assert.ok(validateSignup(input, input.trim()))
  assert.equal(validateSignup(input, input), '')
})
