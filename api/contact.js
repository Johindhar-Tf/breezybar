import { Resend } from 'resend'

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;')
}

async function readPayload(req) {
  if (req.body && typeof req.body === 'object') {
    return req.body
  }

  if (typeof req.body === 'string') {
    return req.body ? JSON.parse(req.body) : {}
  }

  let raw = ''
  for await (const chunk of req) {
    raw += chunk
  }

  if (!raw) {
    return {}
  }

  return JSON.parse(raw)
}

function sendJson(res, statusCode, payload) {
  if (typeof res.status === 'function' && typeof res.json === 'function') {
    return res.status(statusCode).json(payload)
  }

  res.statusCode = statusCode
  res.setHeader('Content-Type', 'application/json')
  res.end(JSON.stringify(payload))
  return undefined
}

function normalizeOrigin(value) {
  return String(value || '')
    .trim()
    .replace(/\/+$/, '')
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return sendJson(res, 405, { error: 'Method Not Allowed' })
  }

  try {
    const allowedOrigin = process.env.ALLOWED_ORIGIN || ''
    const origin = normalizeOrigin(req.headers.origin)
    const allowedOrigins = allowedOrigin
      .split(',')
      .map(normalizeOrigin)
      .filter(Boolean)

    if (allowedOrigins.length === 0 || !allowedOrigins.includes(origin)) {
      return sendJson(res, 403, { error: 'Forbidden' })
    }

    const payload = await readPayload(req)
    const { name, phone, eventType, eventDate, guestCount = 'Not provided', website } = payload

    if (website) {
      return sendJson(res, 200, { success: true })
    }

    if (!name || !phone || !eventType || !eventDate) {
      return sendJson(res, 400, { error: 'Missing required fields' })
    }

    const resendApiKey = process.env.RESEND_API_KEY
    const ownerEmail = process.env.OWNER_EMAIL

    if (!resendApiKey || !ownerEmail) {
      throw new Error('Missing RESEND_API_KEY or OWNER_EMAIL')
    }

    const resend = new Resend(resendApiKey)

    await resend.emails.send({
      from: 'onboarding@resend.dev',
      to: ownerEmail,
      subject: 'New Event Booking Request - Breezy Bar',
      html: `
        <h2>New Event Booking Request - Breezy Bar</h2>
        <p><strong>Name:</strong> ${escapeHtml(name)}</p>
        <p><strong>Phone:</strong> ${escapeHtml(phone)}</p>
        <p><strong>Event Type:</strong> ${escapeHtml(eventType)}</p>
        <p><strong>Event Date:</strong> ${escapeHtml(eventDate)}</p>
        <p><strong>Guest Count:</strong> ${escapeHtml(guestCount)}</p>
      `,
    })

    return sendJson(res, 200, { success: true })
  } catch (error) {
    console.error('Contact form error:', error)
    return sendJson(res, 500, { error: 'Internal Server Error' })
  }
}
