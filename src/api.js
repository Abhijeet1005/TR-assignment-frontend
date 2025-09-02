export const API_BASE = '/api'

export async function loginRequest({ username, password }) {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ username, password }),
  })
  return res
}

export async function registerRequest({ username, password }) {
  const res = await fetch(`${API_BASE}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify({ username, password }),
  })
  return res
}

export async function requestAccess({ username }) {
  const res = await fetch(`${API_BASE}/auth/request-access`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username }),
  })
  return res.json()
}

export function getAdminAuth() {
  return localStorage.getItem('adminAuth') || ''
}

export function setAdminAuth(value) {
  localStorage.setItem('adminAuth', value)
}

export async function fetchRequests() {
  const headers = {}
  const token = getAdminAuth()
  if (token) headers['Authorization'] = token
  const res = await fetch(`${API_BASE}/admin/requests`, { headers, credentials: 'include' })
  if (!res.ok) return []
  return res.json()
}

export async function approveUser(userId) {
  const headers = { 'Content-Type': 'application/json' }
  const token = getAdminAuth()
  if (token) headers['Authorization'] = token
  const res = await fetch(`${API_BASE}/admin/approve/${userId}`, { method: 'POST', headers, credentials: 'include' })
  return res.ok
}
