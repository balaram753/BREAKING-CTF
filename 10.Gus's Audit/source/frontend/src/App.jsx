import { useState } from 'react';

export default function App() {
  const [session, setSession] = useState(null);
  const [role, setRole] = useState('user');

  async function login() {
    const res = await fetch('/api/login', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ username: 'victor', password: 'los-pollos' })
    });
    const data = await res.json();
    setSession(data.token);
    setRole(data.role);
  }

  async function adminReport() {
    const auditNonce = window.prompt('Audit nonce');
    const res = await fetch('/api/admin/report', {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${session}` },
      body: JSON.stringify({ auditNonce })
    });
    console.log(await res.json());
  }

  return <main>
    <button onClick={login}>Login as Victor</button>
    {role === 'admin' && <button onClick={adminReport}>Admin report</button>}
  </main>;
}
