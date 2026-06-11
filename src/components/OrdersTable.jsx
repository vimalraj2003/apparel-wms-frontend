import React, { useState } from 'react';
import { format } from 'date-fns';
import { C, STATUS_META, CHANNELS, ZONES } from '../utils/tokens';
import { StatusBadge, PriorityBadge, Btn, Input, Select } from './UI';
import { api } from '../utils/api';

const STATUSES   = ['all','received','picking','picked','packing','packed','dispatched','delivered'];
const PRIORITIES = ['all','urgent','high','normal','low'];

export function OrdersTable({ orders, total, loading, filters, setFilters, onRefresh, staff }) {
  const [busy, setBusy] = useState(null);

  async function advance(order) {
    const next = STATUS_META[order.status]?.next;
    if (!next) return;
    setBusy(order.id);
    try {
      await api.updateStatus(order.id, { status: next, performed_by: 'Warehouse' });
      onRefresh();
    } catch (e) { alert(e.message); }
    finally { setBusy(null); }
  }

  async function cancel(order) {
    if (!window.confirm(`Cancel ${order.order_number}?`)) return;
    setBusy(order.id);
    try {
      await api.updateStatus(order.id, { status: 'cancelled', performed_by: 'Warehouse' });
      onRefresh();
    } catch (e) { alert(e.message); }
    finally { setBusy(null); }
  }

  return (
    <div>
      {/* Filter bar */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
        <Input
          placeholder="Search order, customer, product, SKU…"
          value={filters.search || ''}
          onChange={e => setFilters(f => ({ ...f, search: e.target.value, page: 1 }))}
          style={{ flex: '1 1 200px' }}
        />
        <Select value={filters.status || 'all'} onChange={e => setFilters(f => ({ ...f, status: e.target.value, page: 1 }))} style={{ width: 140 }}>
          {STATUSES.map(s => <option key={s} value={s}>{s === 'all' ? 'All statuses' : STATUS_META[s]?.label || s}</option>)}
        </Select>
        <Select value={filters.priority || 'all'} onChange={e => setFilters(f => ({ ...f, priority: e.target.value, page: 1 }))} style={{ width: 130 }}>
          {PRIORITIES.map(p => <option key={p} value={p}>{p === 'all' ? 'All priorities' : p.charAt(0).toUpperCase()+p.slice(1)}</option>)}
        </Select>
        <Select value={filters.zone || 'all'} onChange={e => setFilters(f => ({ ...f, zone: e.target.value, page: 1 }))} style={{ width: 110 }}>
          {['all',...ZONES].map(z => <option key={z} value={z}>{z === 'all' ? 'All zones' : 'Zone '+z}</option>)}
        </Select>
        <Select value={filters.channel || 'all'} onChange={e => setFilters(f => ({ ...f, channel: e.target.value, page: 1 }))} style={{ width: 130 }}>
          {['all',...CHANNELS].map(c => <option key={c} value={c}>{c === 'all' ? 'All channels' : c.charAt(0).toUpperCase()+c.slice(1)}</option>)}
        </Select>
      </div>

      <div style={{ fontSize: 11, color: C.textSub, marginBottom: 10 }}>
        {orders.length} of {total} orders
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr style={{ borderBottom: `1px solid ${C.border}` }}>
              {['Order','Customer','Product','Size / Colour','Qty','Zone','Status','Priority','Assigned','Courier','ETA',''].map(h => (
                <th key={h} style={{
                  padding: '9px 11px', textAlign: 'left', whiteSpace: 'nowrap',
                  fontSize: 10.5, fontWeight: 700, color: C.textSub, letterSpacing: '0.08em'
                }}>{h.toUpperCase()}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={12} style={{ padding: 40, textAlign: 'center', color: C.textSub }}>Loading…</td></tr>
            ) : !orders.length ? (
              <tr><td colSpan={12} style={{ padding: 40, textAlign: 'center', color: C.textSub }}>No orders match these filters.</td></tr>
            ) : orders.map(o => {
              const isOverdue = o.expected_dispatch && new Date(o.expected_dispatch) < new Date()
                && !['dispatched','delivered','cancelled'].includes(o.status);
              const next = STATUS_META[o.status]?.next;
              return (
                <tr key={o.id} style={{
                  borderBottom: `1px solid ${C.border}20`,
                  background: isOverdue ? '#1e0e0e' : o.priority === 'urgent' ? '#1a1500' : 'transparent',
                }}
                  onMouseEnter={e => e.currentTarget.style.background = C.panel}
                  onMouseLeave={e => e.currentTarget.style.background = isOverdue ? '#1e0e0e' : o.priority === 'urgent' ? '#1a1500' : 'transparent'}
                >
                  <td style={tdS}>
                    <span style={{ fontFamily: "'DM Mono',monospace", fontSize: 12, color: C.gold }}>{o.order_number}</span>
                    {isOverdue && <div style={{ fontSize: 9.5, color: '#fc8181', fontWeight: 700, marginTop: 1 }}>OVERDUE</div>}
                  </td>
                  <td style={tdS}>
                    <div style={{ color: C.text }}>{o.customer_name}</div>
                    <div style={{ fontSize: 11, color: C.textSub }}>{o.customer_phone}</div>
                  </td>
                  <td style={tdS}>
                    <div style={{ color: C.text, maxWidth: 180 }}>{o.product_name}</div>
                    <div style={{ fontSize: 11, color: C.textSub }}>{o.sku} · {o.category}</div>
                  </td>
                  <td style={{ ...tdS, whiteSpace: 'nowrap' }}>
                    <span style={{ color: C.text }}>{o.size || '—'}</span>
                    {o.colour && <span style={{ color: C.textSub }}> / {o.colour}</span>}
                  </td>
                  <td style={{ ...tdS, fontFamily: "'DM Mono',monospace", textAlign: 'center', color: C.text, fontWeight: 600 }}>{o.quantity}</td>
                  <td style={tdS}>
                    <span style={{ color: C.gold, fontWeight: 700 }}>{o.zone || '—'}</span>
                    {o.rack_location && <span style={{ color: C.textSub }}> / {o.rack_location}</span>}
                  </td>
                  <td style={tdS}><StatusBadge status={o.status} /></td>
                  <td style={tdS}><PriorityBadge priority={o.priority} /></td>
                  <td style={{ ...tdS, fontSize: 12, color: C.textSub }}>
                    {o.picker_name || o.packer_name || '—'}
                  </td>
                  <td style={{ ...tdS, fontSize: 12, color: C.textSub }}>{o.courier || '—'}</td>
                  <td style={{ ...tdS, fontSize: 11, color: isOverdue ? '#fc8181' : C.textSub, whiteSpace: 'nowrap' }}>
                    {o.expected_dispatch ? format(new Date(o.expected_dispatch), 'dd MMM HH:mm') : '—'}
                  </td>
                  <td style={{ ...tdS, whiteSpace: 'nowrap' }}>
                    <div style={{ display: 'flex', gap: 5 }}>
                      {next && (
                        <Btn variant="advance" disabled={busy === o.id}
                          onClick={() => advance(o)}
                          style={{ fontSize: 11, padding: '4px 9px' }}>
                          {busy === o.id ? '…' : `→ ${STATUS_META[next].label}`}
                        </Btn>
                      )}
                      {!['delivered','cancelled'].includes(o.status) && (
                        <Btn variant="danger" disabled={busy === o.id}
                          onClick={() => cancel(o)}
                          style={{ fontSize: 11, padding: '4px 8px' }}>✕</Btn>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 8, marginTop: 14 }}>
        {(filters.page || 1) > 1 && (
          <Btn onClick={() => setFilters(f => ({ ...f, page: f.page - 1 }))}>← Prev</Btn>
        )}
        <span style={{ fontSize: 12, color: C.textSub }}>Page {filters.page || 1}</span>
        {orders.length >= (filters.limit || 50) && (
          <Btn onClick={() => setFilters(f => ({ ...f, page: (f.page || 1) + 1 }))}>Next →</Btn>
        )}
      </div>
    </div>
  );
}

const tdS = { padding: '9px 11px', verticalAlign: 'middle' };
