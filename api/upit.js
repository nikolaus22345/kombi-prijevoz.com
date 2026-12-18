// Vercel function: receives quote requests (upiti) from the site and forwards them by email.
//
// Environment variables (Vercel → Project → Settings → Environment Variables):
//   RESEND_API_KEY   API key from resend.com (free tier is enough)
//   ORDER_TO         where orders go, e.g. upiti@kombi-prijevoz.com (comma-separated for several)
//   ORDER_FROM       sender on a domain verified in Resend, e.g. "Kombi-prijevoz <upiti@kombi-prijevoz.com>"
//   ORDER_WEBHOOK    optional: also POST the order as JSON to this URL (Slack, Make, Zapier, Google Sheets…)
// Without RESEND_API_KEY/ORDER_TO and ORDER_WEBHOOK the function answers 503 and the site tells the
// customer that sending failed, so no order is ever silently lost.

const MAX_BYTES = 20000;
const KINDS = { upit: 'Upit', carrier: 'Prijava prijevoznika', prijava: 'Zahtjev za prijavu' };

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const yes = v => (v === true ? 'da' : v === false ? 'ne' : v);

function rows(o, prefix = '') {
  const out = [];
  for (const [k, v] of Object.entries(o || {})) {
    if (v === '' || v === null || v === undefined) continue;
    if (Array.isArray(v)) v.forEach((x, i) => out.push(...(typeof x === 'object' ? rows(x, `${prefix}${k} ${i + 1}: `) : [[`${prefix}${k} ${i + 1}`, x]])));
    else if (typeof v === 'object') out.push(...rows(v, `${prefix}${k} `));
    else out.push([prefix + k, yes(v)]);
  }
  return out;
}

function readBody(req) {
  if (req.body && typeof req.body === 'object') return Promise.resolve(req.body);
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', c => { raw += c; if (raw.length > MAX_BYTES) reject(new Error('too large')); });
    req.on('end', () => { try { resolve(JSON.parse(raw || '{}')); } catch (e) { reject(e); } });
    req.on('error', reject);
  });
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ ok: false }); }
  let data;
  try { data = typeof req.body === 'string' ? JSON.parse(req.body) : await readBody(req); } catch { return res.status(400).json({ ok: false, error: 'bad json' }); }
  if (!data || JSON.stringify(data).length > MAX_BYTES || !KINDS[data.kind]) return res.status(400).json({ ok: false, error: 'bad request' });
  if (data.website) return res.status(200).json({ ok: true }); /* honeypot */

  const kind = KINDS[data.kind];
  const who = data.name;
  const where = data.od && data.do ? `${data.od} → ${data.do}` : '';
  const subject = `${kind} ${data.code || ''} · ${[who, where].filter(Boolean).join(' · ')}`.trim();
  const table = rows(data).map(([k, v]) => `<tr><th align="left" style="padding:4px 12px 4px 0;color:#555;font-weight:500">${esc(k)}</th><td style="padding:4px 0">${esc(v)}</td></tr>`).join('');
  const html = `<h2 style="font-family:sans-serif">${esc(subject)}</h2><table style="font-family:sans-serif;font-size:14px;border-collapse:collapse">${table}</table>`;
  const text = rows(data).map(([k, v]) => `${k}: ${v}`).join('\n');
  const replyTo = /@/.test(data.email || '') ? data.email : undefined;

  const jobs = [];
  if (process.env.RESEND_API_KEY && process.env.ORDER_TO) {
    jobs.push(fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: process.env.ORDER_FROM || 'Kombi-prijevoz.com <onboarding@resend.dev>',
        to: process.env.ORDER_TO.split(',').map(s => s.trim()).filter(Boolean),
        reply_to: replyTo, subject, html, text,
      }),
    }).then(r => { if (!r.ok) throw new Error('resend ' + r.status); }));
  }
  if (process.env.ORDER_WEBHOOK) {
    jobs.push(fetch(process.env.ORDER_WEBHOOK, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ subject, ...data, received: new Date().toISOString() }) })
      .then(r => { if (!r.ok) throw new Error('webhook ' + r.status); }));
  }
  if (!jobs.length) return res.status(503).json({ ok: false, error: 'not configured' });

  const results = await Promise.allSettled(jobs);
  if (results.some(r => r.status === 'fulfilled')) return res.status(200).json({ ok: true });
  console.error('order not delivered', subject, results.map(r => r.reason && r.reason.message));
  return res.status(502).json({ ok: false });
};
