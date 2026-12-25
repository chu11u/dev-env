import http from 'node:http'
import crypto from 'node:crypto'
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DIST_DIR = path.resolve(__dirname, 'dist')
const FIXTURES_PATH = path.resolve(__dirname, 'src/data/fixtures.json')

const PORT = Number(process.env.PORT || 3009)
const API_URL = (process.env.SHOPPING_API_URL || '').trim().replace(/\/+$/, '')
const READ_TOKEN = (process.env.SHOPPING_READ_TOKEN || '').trim()
const WRITE_TOKEN = (process.env.SHOPPING_WRITE_TOKEN || '').trim()
const EDIT_TOKEN = (process.env.SHOPPING_EDIT_TOKEN || '').trim()
const UPSTREAM_TIMEOUT_MS = 8000
const MS_SEARCH_TIMEOUT_MS = 3000
const MS_CACHE_TTL_MS = 600_000
const MS_CACHE_MAX = 200
const MS_RATE_LIMIT = 30
const MS_RATE_WINDOW_MS = 60_000
const MS_CONCURRENCY_MAX = 2
const MS_CONCURRENCY_WAIT_MS = 500

let msMarketSyncAt = undefined
const msSearchCache = new Map()
const msSearchInflight = new Map()
const msSearchRate = new Map()
let msSearchActive = 0

const WEEK_START_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:[+-]\d{2}:\d{2}|Z)$/
const RECEIPT_ID_RE = /^\d{1,9}$/
const MEDIA_IDX_RE = /^\d{1,2}$/
const MAX_BODY_BYTES = 256 * 1024

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'no-referrer',
  'Content-Security-Policy':
    "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'",
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
}

let cachedFixtures = null
async function loadFixtures() {
  if (!cachedFixtures) {
    const raw = await fs.readFile(FIXTURES_PATH, 'utf-8')
    cachedFixtures = JSON.parse(raw)
  }
  return cachedFixtures
}

function sendJson(res, status, data, extraHeaders = {}) {
  const body = JSON.stringify(data)
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...SECURITY_HEADERS,
    ...extraHeaders,
  })
  res.end(body)
}

async function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = []
    let total = 0
    req.on('data', (chunk) => {
      total += chunk.length
      if (total > MAX_BODY_BYTES) {
        reject(new Error('Body too large'))
        req.destroy()
        return
      }
      chunks.push(chunk)
    })
    req.on('end', () => {
      try {
        const text = Buffer.concat(chunks).toString('utf-8')
        resolve(text.trim() ? JSON.parse(text) : {})
      } catch {
        reject(new Error('Invalid JSON'))
      }
    })
    req.on('error', reject)
  })
}

function timingSafeTokenEqual(given, expected) {
  if (!given || !expected) return false
  const a = Buffer.from(given, 'utf-8')
  const b = Buffer.from(expected, 'utf-8')
  if (a.length !== b.length) return false
  return crypto.timingSafeEqual(a, b)
}

function isEditAuthorized(req) {
  const raw = req.headers['x-edit-token']
  const given = typeof raw === 'string' ? raw.trim() : ''
  return timingSafeTokenEqual(given, EDIT_TOKEN)
}

function clientIp(req) {
  const xf = req.headers['x-forwarded-for']
  if (typeof xf === 'string' && xf.trim()) return xf.split(',')[0].trim()
  return req.socket?.remoteAddress || '127.0.0.1'
}

function msSearchRateOk(ip) {
  const now = Date.now()
  let ts = (msSearchRate.get(ip) || []).filter((t) => now - t < MS_RATE_WINDOW_MS)
  if (ts.length >= MS_RATE_LIMIT) {
    msSearchRate.set(ip, ts)
    return false
  }
  ts.push(now)
  msSearchRate.set(ip, ts)
  return true
}

function msCacheGet(key) {
  const ent = msSearchCache.get(key)
  if (!ent) return null
  if (Date.now() - ent.at > MS_CACHE_TTL_MS) {
    msSearchCache.delete(key)
    return null
  }
  if (msMarketSyncAt !== undefined && ent.syncAt !== msMarketSyncAt) return null
  return ent.data
}

function msCacheSet(key, data, syncAt) {
  msSearchCache.set(key, { at: Date.now(), syncAt, data })
  if (msSearchCache.size > MS_CACHE_MAX) {
    const oldest = msSearchCache.keys().next().value
    msSearchCache.delete(oldest)
  }
}

async function msAcquireSlot() {
  const deadline = Date.now() + MS_CONCURRENCY_WAIT_MS
  while (msSearchActive >= MS_CONCURRENCY_MAX) {
    if (Date.now() >= deadline) return false
    await new Promise((r) => setTimeout(r, 25))
  }
  msSearchActive++
  return true
}

async function fetchMarketSearchUpstream(upstreamQs) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), MS_SEARCH_TIMEOUT_MS)
  try {
    const headers = { Accept: 'application/json' }
    if (READ_TOKEN) headers['X-Read-Token'] = READ_TOKEN
    const resp = await fetch(`${API_URL}/internal/shopping/market/search?${upstreamQs}`, {
      method: 'GET',
      headers,
      signal: controller.signal,
    })
    const text = await resp.text()
    if (!resp.ok) {
      return { ok: false, status: resp.status >= 500 ? 503 : resp.status, error: 'Search unavailable' }
    }
    const data = JSON.parse(text)
    const syncAt = data.last_sync_at ?? null
    if (msMarketSyncAt !== undefined && syncAt !== msMarketSyncAt) msSearchCache.clear()
    msMarketSyncAt = syncAt
    return { ok: true, data }
  } catch (err) {
    const timedOut = err?.name === 'AbortError'
    return {
      ok: false,
      status: timedOut ? 504 : 503,
      error: timedOut ? 'Upstream timeout' : 'Search unavailable',
    }
  } finally {
    clearTimeout(timer)
  }
}

async function marketSearchLive(cacheKey, upstreamQs) {
  if (msSearchInflight.has(cacheKey)) return msSearchInflight.get(cacheKey)
  const work = (async () => {
    const cached = msCacheGet(cacheKey)
    if (cached) return { ok: true, data: cached }
    if (!(await msAcquireSlot())) return { ok: false, status: 503, error: 'Too many concurrent searches' }
    try {
      const up = await fetchMarketSearchUpstream(upstreamQs)
      if (up.ok) msCacheSet(cacheKey, up.data, msMarketSyncAt)
      return up
    } finally {
      msSearchActive--
    }
  })()
  msSearchInflight.set(cacheKey, work)
  try {
    return await work
  } finally {
    msSearchInflight.delete(cacheKey)
  }
}

async function fetchUpstream(upstreamPath, options = {}) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS)
  try {
    const headers = { Accept: 'application/json', ...(options.headers || {}) }
    if (options.auth === 'write') {
      if (WRITE_TOKEN) headers['X-Write-Token'] = WRITE_TOKEN
    } else if (READ_TOKEN) {
      headers['X-Read-Token'] = READ_TOKEN
    }
    const resp = await fetch(`${API_URL}${upstreamPath}`, {
      method: options.method || 'GET',
      headers,
      body: options.body,
      signal: controller.signal,
    })
    const text = await resp.text()
    if (!resp.ok) {
      return { ok: false, status: resp.status >= 500 ? 502 : resp.status, error: 'Upstream service unavailable' }
    }
    return { ok: true, status: 200, data: JSON.parse(text) }
  } catch {
    return { ok: false, status: 502, error: 'Upstream service unavailable' }
  } finally {
    clearTimeout(timer)
  }
}

async function handleApi(req, res, url) {
  const isLive = Boolean(API_URL)

  if (url.pathname === '/api/history') {
    const rawLimit = Number(url.searchParams.get('limit') || '52')
    const limit = Number.isFinite(rawLimit) ? Math.min(Math.max(1, Math.trunc(rawLimit)), 200) : 52
    const includeItems = ['1', 'true', 'yes'].includes(
      (url.searchParams.get('include_items') || '1').toLowerCase(),
    )

    if (!isLive) {
      const fx = await loadFixtures()
      const weeks = fx.weeks.slice(0, limit).map((w) => {
        if (includeItems) return w
        const { bought: _b, leftover: _l, queued: _q, removed: _r, ...summary } = w
        return summary
      })
      return sendJson(res, 200, { mode: 'fixture', weeks })
    }

    const q = `limit=${limit}&include_items=${includeItems ? '1' : '0'}`
    const up = await fetchUpstream(`/internal/shopping/history?${q}`)
    if (!up.ok) return sendJson(res, up.status, { error: up.error })
    return sendJson(res, 200, { mode: 'live', weeks: up.data.weeks || [] })
  }

  if (url.pathname.startsWith('/api/history/')) {
    let weekStart = ''
    try {
      weekStart = decodeURIComponent(url.pathname.slice('/api/history/'.length))
    } catch {
      return sendJson(res, 400, { error: 'Invalid week_start encoding' })
    }
    if (!WEEK_START_RE.test(weekStart)) {
      return sendJson(res, 400, { error: 'Invalid week_start format' })
    }
    if (!isLive) {
      const fx = await loadFixtures()
      const match = fx.weeks.find((w) => w.week_start === weekStart)
      if (!match) return sendJson(res, 404, { error: 'Week not found' })
      return sendJson(res, 200, { mode: 'fixture', ...match })
    }
    const up = await fetchUpstream(`/internal/shopping/history/${encodeURIComponent(weekStart)}`)
    if (!up.ok) return sendJson(res, up.status, { error: up.error })
    return sendJson(res, 200, { mode: 'live', ...up.data })
  }

  if (url.pathname === '/api/prices') {
    const rawLimit = Number(url.searchParams.get('limit') || '500')
    const limit = Number.isFinite(rawLimit) ? Math.min(Math.max(1, Math.trunc(rawLimit)), 1000) : 500
    if (!isLive) {
      const fx = await loadFixtures()
      return sendJson(res, 200, { mode: 'fixture', prices: (fx.prices || []).slice(0, limit) })
    }
    const up = await fetchUpstream(`/internal/shopping/prices?limit=${limit}`)
    if (!up.ok) return sendJson(res, up.status, { error: up.error })
    return sendJson(res, 200, { mode: 'live', prices: up.data.prices || [] })
  }

  if (url.pathname === '/api/receipts') {
    const rawLimit = Number(url.searchParams.get('limit') || '52')
    const limit = Number.isFinite(rawLimit) ? Math.min(Math.max(1, Math.trunc(rawLimit)), 200) : 52
    if (!isLive) {
      const fx = await loadFixtures()
      return sendJson(res, 200, { mode: 'fixture', receipts: (fx.receipts || []).slice(0, limit) })
    }
    const up = await fetchUpstream(`/internal/shopping/receipts?limit=${limit}`)
    if (!up.ok) return sendJson(res, up.status, { error: up.error })
    return sendJson(res, 200, { mode: 'live', receipts: up.data.receipts || [] })
  }

  const mediaMatch = url.pathname.match(/^\/api\/receipts\/(\d{1,9})\/media\/(\d{1,2})$/)
  if (mediaMatch && req.method === 'GET') {
    const [, rawId, rawIdx] = mediaMatch
    if (!RECEIPT_ID_RE.test(rawId) || !MEDIA_IDX_RE.test(rawIdx)) {
      return sendJson(res, 400, { error: 'Invalid media path' })
    }
    if (!isLive) {
      return sendJson(res, 404, { error: 'No media in fixture mode' })
    }
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS)
    try {
      const headers = {}
      if (READ_TOKEN) headers['X-Read-Token'] = READ_TOKEN
      const resp = await fetch(`${API_URL}/internal/shopping/receipts/${rawId}/media/${rawIdx}`, {
        method: 'GET',
        headers,
        signal: controller.signal,
      })
      if (!resp.ok) {
        return sendJson(res, resp.status >= 500 ? 502 : resp.status, { error: 'Media unavailable' })
      }
      const ctype = resp.headers.get('content-type') || 'application/octet-stream'
      const buf = Buffer.from(await resp.arrayBuffer())
      res.writeHead(200, {
        'Content-Type': ctype,
        'Cache-Control': 'private, max-age=3600',
        ...SECURITY_HEADERS,
      })
      res.end(buf)
      return
    } catch {
      return sendJson(res, 502, { error: 'Media unavailable' })
    } finally {
      clearTimeout(timer)
    }
  }

  if (url.pathname.startsWith('/api/receipts/')) {
    const rawId = url.pathname.slice('/api/receipts/'.length)
    if (!RECEIPT_ID_RE.test(rawId)) {
      return sendJson(res, 400, { error: 'Invalid receipt_id format' })
    }
    if (req.method === 'PATCH') {
      if (!EDIT_TOKEN) {
        return sendJson(res, 403, { error: 'Receipt editing is disabled' })
      }
      if (!isEditAuthorized(req)) {
        return sendJson(res, 401, { error: 'Edit token required' })
      }
      if (!isLive) {
        return sendJson(res, 400, { error: 'Editing is disabled in fixture mode' })
      }
      let body
      try {
        body = await readJsonBody(req)
      } catch (err) {
        return sendJson(res, 400, { error: err instanceof Error ? err.message : 'Invalid JSON' })
      }
      const up = await fetchUpstream(`/internal/shopping/receipts/${rawId}`, {
        method: 'PATCH',
        auth: 'write',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      if (!up.ok) return sendJson(res, up.status, { error: up.error })
      return sendJson(res, 200, { mode: 'live', ...up.data })
    }
    if (req.method === 'DELETE') {
      if (!EDIT_TOKEN) {
        return sendJson(res, 403, { error: 'Receipt editing is disabled' })
      }
      if (!isEditAuthorized(req)) {
        return sendJson(res, 401, { error: 'Edit token required' })
      }
      if (!isLive) {
        return sendJson(res, 400, { error: 'Deleting is disabled in fixture mode' })
      }
      const up = await fetchUpstream(`/internal/shopping/receipts/${rawId}`, {
        method: 'DELETE',
        auth: 'write',
      })
      if (!up.ok) return sendJson(res, up.status, { error: up.error })
      return sendJson(res, 200, up.data)
    }
    if (!isLive) {
      const fx = await loadFixtures()
      const match = (fx.receipts || []).find((r) => String(r.id) === rawId)
      if (!match) return sendJson(res, 404, { error: 'Receipt not found' })
      return sendJson(res, 200, { mode: 'fixture', ...match })
    }
    const up = await fetchUpstream(`/internal/shopping/receipts/${rawId}`)
    if (!up.ok) return sendJson(res, up.status, { error: up.error })
    return sendJson(res, 200, { mode: 'live', ...up.data })
  }

  if (url.pathname === '/api/market/stores') {
    const rawRad = url.searchParams.get('radius_km')
    const rad = rawRad ? Number(rawRad) : null
    const safeRad = rad !== null && Number.isFinite(rad) ? Math.min(Math.max(1, rad), 50) : null
    if (!isLive) {
      return sendJson(res, 200, { mode: 'fixture', default_radius_km: 10, last_sync_at: null, stores: [] })
    }
    const qs = safeRad !== null ? `?radius_km=${encodeURIComponent(String(safeRad))}` : ''
    const up = await fetchUpstream(`/internal/shopping/market/stores${qs}`)
    if (!up.ok) return sendJson(res, up.status, { error: up.error })
    return sendJson(res, 200, { mode: 'live', ...up.data })
  }

  if (url.pathname === '/api/market/compare') {
    const rawRad = Number(url.searchParams.get('radius_km') || '10')
    const safeRad = Number.isFinite(rawRad) ? Math.min(Math.max(1, rawRad), 50) : 10
    const modeParam = (url.searchParams.get('mode') || 'current').toLowerCase() === 'receipt' ? 'receipt' : 'current'
    const rawRid = url.searchParams.get('receipt_id') || ''
    if (rawRid && !RECEIPT_ID_RE.test(rawRid)) {
      return sendJson(res, 400, { error: 'Invalid receipt_id format' })
    }
    if (!isLive) {
      return sendJson(res, 200, {
        mode: modeParam,
        radius_km: safeRad,
        default_radius_km: 10,
        last_sync_at: null,
        total_items: 0,
        mapped_items: 0,
        unmapped_items: [],
        stores: [],
      })
    }
    const params = new URLSearchParams({ radius_km: String(safeRad), mode: modeParam })
    if (rawRid) params.set('receipt_id', rawRid)
    const up = await fetchUpstream(`/internal/shopping/market/compare?${params.toString()}`)
    if (!up.ok) return sendJson(res, up.status, { error: up.error })
    return sendJson(res, 200, up.data)
  }

  if (url.pathname === '/api/market/search') {
    if (!msSearchRateOk(clientIp(req))) {
      return sendJson(res, 429, { error: 'Rate limit exceeded' })
    }
    const q = (url.searchParams.get('q') || '').replace(/\s+/g, ' ').trim()
    if (q.length < 2 || q.length > 80) {
      return sendJson(res, 400, { error: 'q must be between 2 and 80 characters' })
    }
    const rawRad = Number(url.searchParams.get('radius_km') || '10')
    const safeRad = Number.isFinite(rawRad) ? Math.min(Math.max(1, rawRad), 50) : 10
    const rawLimit = Number(url.searchParams.get('limit') || '30')
    const limit = Number.isFinite(rawLimit) ? Math.min(Math.max(1, Math.trunc(rawLimit)), 100) : 30
    const includePet = ['1', 'true', 'yes'].includes((url.searchParams.get('include_pet') || '').toLowerCase())
    if (!isLive) {
      return sendJson(res, 200, { mode: 'fixture', query: q, radius_km: safeRad, products: [] })
    }
    const cacheKey = `${q}|${safeRad}|${limit}|${includePet ? 1 : 0}`
    const params = new URLSearchParams({ q, radius_km: String(safeRad), limit: String(limit) })
    if (includePet) params.set('include_pet', '1')
    const hit = msCacheGet(cacheKey)
    if (hit) return sendJson(res, 200, hit)
    const up = await marketSearchLive(cacheKey, params.toString())
    if (!up.ok) return sendJson(res, up.status, { error: up.error })
    return sendJson(res, 200, up.data)
  }

  if (url.pathname === '/api/market/promos') {
    const rawRad = Number(url.searchParams.get('radius_km') || '10')
    const safeRad = Number.isFinite(rawRad) ? Math.min(Math.max(1, rawRad), 50) : 10
    const rawLimit = Number(url.searchParams.get('limit') || '40')
    const limit = Number.isFinite(rawLimit) ? Math.min(Math.max(1, Math.trunc(rawLimit)), 200) : 40
    if (!isLive) {
      return sendJson(res, 200, { radius_km: safeRad, last_sync_at: null, promos: [] })
    }
    const up = await fetchUpstream(
      `/internal/shopping/market/promos?radius_km=${encodeURIComponent(String(safeRad))}&limit=${limit}`,
    )
    if (!up.ok) return sendJson(res, up.status, { error: up.error })
    return sendJson(res, 200, up.data)
  }

  return sendJson(res, 404, { error: 'Not found' })
}

async function serveStatic(res, pathname) {
  let decodedPath = pathname
  try {
    decodedPath = decodeURIComponent(pathname)
  } catch {
    res.writeHead(400, SECURITY_HEADERS)
    res.end('Bad request')
    return
  }
  const safePath = decodedPath === '/' ? '/index.html' : decodedPath
  const resolved = path.resolve(DIST_DIR, `.${safePath}`)
  if (resolved !== DIST_DIR && !resolved.startsWith(`${DIST_DIR}${path.sep}`)) {
    res.writeHead(403, SECURITY_HEADERS)
    res.end('Forbidden')
    return
  }

  let target = resolved
  try {
    const stat = await fs.stat(target)
    if (stat.isDirectory()) target = path.join(DIST_DIR, 'index.html')
  } catch {
    target = path.join(DIST_DIR, 'index.html')
  }

  try {
    const data = await fs.readFile(target)
    const ext = path.extname(target).toLowerCase()
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'Cache-Control': ext === '.html' ? 'no-cache' : 'public, max-age=31536000, immutable',
      ...SECURITY_HEADERS,
    })
    res.end(data)
  } catch {
    res.writeHead(500, SECURITY_HEADERS)
    res.end('Internal server error')
  }
}

const server = http.createServer(async (req, res) => {
  if (!req.url) {
    res.writeHead(400, SECURITY_HEADERS)
    res.end('Bad request')
    return
  }
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`)
  const isReceiptMutate =
    (req.method === 'PATCH' || req.method === 'DELETE') &&
    /^\/api\/receipts\/\d{1,9}$/.test(url.pathname)
  if (req.method !== 'GET' && req.method !== 'HEAD' && !isReceiptMutate) {
    return sendJson(res, 405, { error: 'Method not allowed' })
  }
  if (url.pathname === '/health') {
    return sendJson(res, 200, { status: 'ok', mode: API_URL ? 'live' : 'fixture' })
  }
  if (url.pathname.startsWith('/api/')) {
    return handleApi(req, res, url)
  }
  return serveStatic(res, url.pathname)
})

server.listen(PORT, '0.0.0.0', () => {
  console.log(`[shopping-history] listening on :${PORT} (mode=${API_URL ? 'live' : 'fixture'})`)
})
