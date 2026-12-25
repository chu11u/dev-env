import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { spawn, type ChildProcess } from 'node:child_process'
import path from 'node:path'

const SERVER_PATH = path.resolve(__dirname, '../../server.mjs')
const TEST_PORT = 13109
const BASE_URL = `http://127.0.0.1:${TEST_PORT}`

let proc: ChildProcess | null = null

async function waitReady(url: string, timeoutMs = 5000): Promise<void> {
  const start = Date.now()
  while (Date.now() - start < timeoutMs) {
    try {
      const r = await fetch(url)
      if (r.ok) return
    } catch {
      // retry until server listens
    }
    await new Promise((res) => setTimeout(res, 100))
  }
  throw new Error('BFF server did not start in time')
}

describe('shopping BFF server hardening (Zizo C7)', () => {
  beforeAll(async () => {
    proc = spawn(process.execPath, [SERVER_PATH], {
      env: { ...process.env, PORT: String(TEST_PORT), SHOPPING_API_URL: '' },
      stdio: 'ignore',
    })
    await waitReady(`${BASE_URL}/health`)
  })

  afterAll(() => {
    proc?.kill('SIGTERM')
    proc = null
  })

  it('serves /health with security headers', async () => {
    const r = await fetch(`${BASE_URL}/health`)
    expect(r.status).toBe(200)
    expect(r.headers.get('x-content-type-options')).toBe('nosniff')
    expect(r.headers.get('x-frame-options')).toBe('DENY')
    expect(r.headers.get('content-security-policy')).toContain("default-src 'self'")
    expect(await r.json()).toEqual({ status: 'ok', mode: 'fixture' })
  })

  it('rejects malformed %-encoding and invalid weekStart with 400', async () => {
    const badEnc = await fetch(`${BASE_URL}/api/history/%E0%A4%A`)
    expect(badEnc.status).toBe(400)

    const badWeek = await fetch(`${BASE_URL}/api/history/not-a-week`)
    expect(badWeek.status).toBe(400)

    const badStaticEnc = await fetch(`${BASE_URL}/%E0%A4%A`)
    expect(badStaticEnc.status).toBe(400)
  })

  it('rejects non-GET methods with 405', async () => {
    const r = await fetch(`${BASE_URL}/api/history`, { method: 'POST' })
    expect(r.status).toBe(405)
  })

  it('returns fixture history and prices', async () => {
    const hist = await fetch(`${BASE_URL}/api/history?include_items=1`)
    expect(hist.status).toBe(200)
    const hBody = (await hist.json()) as { mode: string; weeks: unknown[] }
    expect(hBody.mode).toBe('fixture')
    expect(hBody.weeks.length).toBeGreaterThan(0)

    const prices = await fetch(`${BASE_URL}/api/prices`)
    expect(prices.status).toBe(200)
    expect(await prices.json()).toEqual({ mode: 'fixture', prices: [] })

    const receipts = await fetch(`${BASE_URL}/api/receipts`)
    expect(receipts.status).toBe(200)
    expect(await receipts.json()).toEqual({ mode: 'fixture', receipts: [] })

    const badReceipt = await fetch(`${BASE_URL}/api/receipts/not-an-id`)
    expect(badReceipt.status).toBe(400)
  })

  it('fails closed on PATCH/DELETE /api/receipts/:id when SHOPPING_EDIT_TOKEN is unset', async () => {
    const patchRes = await fetch(`${BASE_URL}/api/receipts/1`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ store: 'test' }),
    })
    expect(patchRes.status).toBe(403)

    const delRes = await fetch(`${BASE_URL}/api/receipts/1`, { method: 'DELETE' })
    expect(delRes.status).toBe(403)
  })
})

describe('shopping BFF receipt write auth separation', () => {
  const AUTH_PORT = 13110
  const AUTH_URL = `http://127.0.0.1:${AUTH_PORT}`
  let authProc: ChildProcess | null = null

  beforeAll(async () => {
    authProc = spawn(process.execPath, [SERVER_PATH], {
      env: {
        ...process.env,
        PORT: String(AUTH_PORT),
        SHOPPING_API_URL: '',
        SHOPPING_READ_TOKEN: 'read-secret',
        SHOPPING_WRITE_TOKEN: 'write-secret',
        SHOPPING_EDIT_TOKEN: 'edit-secret',
      },
      stdio: 'ignore',
    })
    await waitReady(`${AUTH_URL}/health`)
  })

  afterAll(() => {
    authProc?.kill('SIGTERM')
    authProc = null
  })

  it('rejects unauthenticated or wrong X-Edit-Token on PATCH/DELETE with 401', async () => {
    const noTok = await fetch(`${AUTH_URL}/api/receipts/1`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ store: 'test' }),
    })
    expect(noTok.status).toBe(401)

    const readTokAsEdit = await fetch(`${AUTH_URL}/api/receipts/1`, {
      method: 'DELETE',
      headers: { 'X-Edit-Token': 'read-secret' },
    })
    expect(readTokAsEdit.status).toBe(401)

    // With valid X-Edit-Token in fixture mode, auth passes and hits fixture-mode 400 (not 401/403)
    const validTok = await fetch(`${AUTH_URL}/api/receipts/1`, {
      method: 'DELETE',
      headers: { 'X-Edit-Token': 'edit-secret' },
    })
    expect(validTok.status).toBe(400)
  })
})

describe('shopping BFF market search (Zizo C3)', () => {
  const SEARCH_PORT = 13111
  const SEARCH_URL = `http://127.0.0.1:${SEARCH_PORT}`
  let searchProc: ChildProcess | null = null

  beforeAll(async () => {
    searchProc = spawn(process.execPath, [SERVER_PATH], {
      env: { ...process.env, PORT: String(SEARCH_PORT), SHOPPING_API_URL: '' },
      stdio: 'ignore',
    })
    await waitReady(`${SEARCH_URL}/health`)
  })

  afterAll(() => {
    searchProc?.kill('SIGTERM')
    searchProc = null
  })

  it('returns 400 when q is too short or too long', async () => {
    expect((await fetch(`${SEARCH_URL}/api/market/search?q=x`)).status).toBe(400)
    expect((await fetch(`${SEARCH_URL}/api/market/search?q=${'א'.repeat(81)}`)).status).toBe(400)
  })

  it('clamps radius_km to 1..50 and returns fixture empty products', async () => {
    const low = await fetch(`${SEARCH_URL}/api/market/search?q=mi&radius_km=0`)
    expect(low.status).toBe(200)
    expect((await low.json()).radius_km).toBe(1)

    const high = await fetch(
      `${SEARCH_URL}/api/market/search?q=${encodeURIComponent('סלמון טרי')}&radius_km=999`,
    )
    expect(high.status).toBe(200)
    const body = (await high.json()) as { mode: string; query: string; radius_km: number; products: unknown[] }
    expect(body.mode).toBe('fixture')
    expect(body.query).toBe('סלמון טרי')
    expect(body.radius_km).toBe(50)
    expect(body.products).toEqual([])
  })

  it('returns 429 after more than 30 requests per minute from the same client', async () => {
    const url = `${SEARCH_URL}/api/market/search?q=rate+limit+probe`
    let lastStatus = 200
    for (let i = 0; i < 31; i++) {
      const r = await fetch(url)
      lastStatus = r.status
    }
    expect(lastStatus).toBe(429)
  })
})
