const BASE = process.env.REACT_APP_API_URL || '';

async function req(path, opts = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...opts.headers },
    ...opts,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || `Error ${res.status}`);
  }
  return res.json();
}

export const api = {
  getDashboard:     ()         => req('/api/dashboard'),
  getOrders:        (p = {})   => req('/api/orders?' + new URLSearchParams(
    Object.fromEntries(Object.entries(p).filter(([,v]) => v && v !== 'all'))
  )),
  createOrder:      (d)        => req('/api/orders',              { method: 'POST',   body: JSON.stringify(d) }),
  updateStatus:     (id, d)    => req(`/api/orders/${id}/status`, { method: 'PATCH',  body: JSON.stringify(d) }),
  updateOrder:      (id, d)    => req(`/api/orders/${id}`,        { method: 'PATCH',  body: JSON.stringify(d) }),
  deleteOrder:      (id)       => req(`/api/orders/${id}`,        { method: 'DELETE' }),
  getActivity:      (id)       => req(`/api/orders/${id}/activity`),
  getStaff:         ()         => req('/api/staff'),
  createStaff:      (d)        => req('/api/staff',               { method: 'POST',   body: JSON.stringify(d) }),
  getSnapshots:     (h = 24)   => req(`/api/snapshots?hours=${h}`),
  triggerSnapshot:  ()         => req('/api/snapshots/trigger',   { method: 'POST' }),
};
