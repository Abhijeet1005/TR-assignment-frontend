import { useEffect, useMemo, useState } from 'react'
import { ShinyButton } from './components/ShinyButton.jsx'
import { Modal } from './components/Modal.jsx'
import { approveUser, fetchRequests, getAdminAuth, loginRequest, registerRequest, requestAccess, setAdminAuth } from './api.js'
import './app.css'

export default function App() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loginMsg, setLoginMsg] = useState('')
  const [canRequest, setCanRequest] = useState(false)

  const [regUsername, setRegUsername] = useState('')
  const [regPassword, setRegPassword] = useState('')
  const [regMsg, setRegMsg] = useState('')

  const [adminAuth, setAdminAuthState] = useState(getAdminAuth())
  const [requests, setRequests] = useState([])
  const [lastIds, setLastIds] = useState([])

  const [popupUser, setPopupUser] = useState(null)

  const newRequests = useMemo(() => {
    const prev = new Set(lastIds)
    return requests.filter((r) => !prev.has(r._id))
  }, [lastIds, requests])

  useEffect(() => {
    if (newRequests.length > 0 && !popupUser) setPopupUser(newRequests[0])
  }, [newRequests, popupUser])

  async function handleLogin(e) {
    e.preventDefault()
    setLoginMsg('')
    setCanRequest(false)
    try {
      const res = await loginRequest({ username, password })
      if (res.status === 200) {
        setLoginMsg('Login success')
      } else if (res.status === 403) {
        setLoginMsg('Access not allowed. You can request access.')
        setCanRequest(true)
      } else {
        const data = await res.json().catch(() => ({}))
        setLoginMsg(data.error || `Login failed (${res.status})`)
      }
    } catch {
      setLoginMsg('Network error')
    }
  }

  async function handleRequestAccess() {
    const out = await requestAccess({ username })
    setLoginMsg(out.message || 'Requested')
    setCanRequest(false)
  }

  async function handleRegister(e) {
    e.preventDefault()
    setRegMsg('')
    try {
      const res = await registerRequest({ username: regUsername, password: regPassword })
      if (res.status === 200 || res.status === 201) {
        setRegMsg('Registration success')
      } else {
        const data = await res.json().catch(() => ({}))
        setRegMsg(data.error || `Registration failed (${res.status})`)
      }
    } catch {
      setRegMsg('Network error')
    }
  }

  function saveAdminAuth() {
    setAdminAuth(adminAuth)
    setAdminAuthState(adminAuth)
  }

  async function loadRequests() {
    const list = await fetchRequests()
    setRequests(list)
    setLastIds(list.map((r) => r._id))
  }

  async function approve(id) {
    const ok = await approveUser(id)
    if (ok) {
      await loadRequests()
      if (popupUser?._id === id) setPopupUser(null)
    }
  }

  useEffect(() => {
    loadRequests()
    const t = setInterval(loadRequests, 3000)
    return () => clearInterval(t)
  }, [])

  return (
    <div className="layout">
      <div className="pane left">
        <div className="pane-header">
          <h2>Admin Panel</h2>
          <div className="admin-auth">
            <input
              placeholder="Bearer <admin-token>"
              value={adminAuth}
              onChange={(e) => setAdminAuthState(e.target.value)}
            />
            <ShinyButton onClick={saveAdminAuth}>Save</ShinyButton>
          </div>
        </div>
        <div className="requests">
          <h3>Pending Requests</h3>
          <ul>
            {requests.map((r) => (
              <li key={r._id} className="request-item">
                <div className="req-user">
                  <strong>{r.username}</strong>
                  <small>{r._id}</small>
                </div>
                <ShinyButton onClick={() => approve(r._id)}>Approve</ShinyButton>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="pane right">
        <div className="pane-header">
          <h2>User</h2>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <form className="card" onSubmit={handleLogin}>
            <label>
              <span>Username</span>
              <input value={username} onChange={(e) => setUsername(e.target.value)} required />
            </label>
            <label>
              <span>Password</span>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </label>
            <ShinyButton type="submit">Login</ShinyButton>
            <div className="message">{loginMsg}</div>
            {canRequest && (
              <ShinyButton className="secondary" onClick={handleRequestAccess}>
                Request Access
              </ShinyButton>
            )}
          </form>

          <form className="card" onSubmit={handleRegister}>
            <label>
              <span>Username</span>
              <input value={regUsername} onChange={(e) => setRegUsername(e.target.value)} required />
            </label>
            <label>
              <span>Password</span>
              <input type="password" value={regPassword} onChange={(e) => setRegPassword(e.target.value)} required />
            </label>
            <ShinyButton type="submit">Register</ShinyButton>
            <div className="message">{regMsg}</div>
          </form>
        </div>
      </div>

      <Modal
        open={!!popupUser}
        onClose={() => setPopupUser(null)}
        title="New Access Request"
        actions={
          <>
            <button className="btn" onClick={() => popupUser && approve(popupUser._id)}>Approve</button>
            <button className="btn secondary" onClick={() => setPopupUser(null)}>Dismiss</button>
          </>
        }
      >
        {popupUser && (
          <p>
            <strong>{popupUser.username}</strong> is requesting access.
          </p>
        )}
      </Modal>
    </div>
  )
}
