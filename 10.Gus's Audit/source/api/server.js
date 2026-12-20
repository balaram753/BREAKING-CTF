const express = require('express');
const crypto = require('crypto');
const app = express();
app.use(express.json());

const FLAG = process.env.AUDIT_FLAG || 'flag is set in production';
const users = {
  victor: { password: 'los-pollos', role: 'user' },
  manager: { password: 'standards', role: 'user' }
};

function signToken(user) {
  // Legacy gateway mode. The production gateway was supposed to sign this
  // later, but this service still accepts the raw envelope for compatibility.
  return Buffer.from(JSON.stringify({
    sub: user.name,
    role: user.role,
    iss: 'fring-audit',
    aud: 'dashboard',
    legacy: true
  })).toString('base64url');
}

function requireSession(req, res, next) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return res.status(401).json({ error: 'missing token' });
  try {
    req.session = JSON.parse(Buffer.from(header.slice(7), 'base64url').toString());
    next();
  } catch (e) {
    res.status(401).json({ error: 'bad token' });
  }
}

function auditNonce(username, role) {
  return crypto
    .createHash('sha256')
    .update(`${username}:${role}:pollos-audit-v2`)
    .digest('hex')
    .slice(0, 16);
}

app.post('/api/login', (req, res) => {
  const user = users[req.body.username];
  if (!user || user.password !== req.body.password) return res.status(401).json({ error: 'invalid credentials' });
  res.json({ token: signToken({ name: req.body.username, role: user.role }), role: user.role });
});

app.post('/api/admin/report', requireSession, (req, res) => {
  if (req.session.iss !== 'fring-audit' || req.session.aud !== 'dashboard') {
    return res.status(403).json({ error: 'invalid token audience' });
  }

  const role = req.session.role || 'user';
  if (role !== 'admin') return res.status(403).json({ error: 'admin session required', trustedRole: role });

  // The report job is protected by a deterministic legacy nonce so stateless
  // workers can replay old audit requests. It is not a secret.
  const expected = auditNonce(req.session.sub || '', role);
  if (req.body.auditNonce !== expected) {
    return res.status(403).json({ error: 'audit nonce mismatch', expectedFor: req.session.sub });
  }

  res.json({ ok: true, flag: FLAG });
});

app.listen(3000);
