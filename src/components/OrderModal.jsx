import React, { useState } from 'react';
import { C, CHANNELS, CATEGORIES, SIZES, ZONES, COURIERS } from '../utils/tokens';
import { Field, Input, Select, Textarea, Btn } from './UI';
import { api } from '../utils/api';

const BLANK = {
  order_number: '', customer_name: '', customer_phone: '',
  channel: 'website', category: '', product_name: '', sku: '',
  size: '', colour: '', quantity: 1, priority: 'normal',
  assigned_picker: '', assigned_packer: '',
  zone: 'A', rack_location: '', courier: '', notes: '', expected_dispatch: '',
};

export function OrderModal({ onClose, onSuccess, staff = [] }) {
  const [form, setForm]       = useState(BLANK);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const pickers    = staff.filter(s => ['picker','supervisor'].includes(s.role));
  const packers    = staff.filter(s => ['packer','supervisor'].includes(s.role));

  async function submit(e) {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      await api.createOrder({
        ...form,
        quantity:         parseInt(form.quantity) || 1,
        assigned_picker:  form.assigned_picker || null,
        assigned_packer:  form.assigned_packer || null,
        expected_dispatch: form.expected_dispatch || null,
      });
      onSuccess(); onClose();
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }

  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.72)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999,
    }} onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={{
        background: C.surface, border: `1px solid ${C.border}`,
        borderRadius: 12, padding: 28, width: '100%', maxWidth: 580,
        maxHeight: '92vh', overflowY: 'auto',
      }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
          <div>
            <div style={{ fontSize: 17, fontWeight: 700, color: C.text }}>New Order</div>
            <div style={{ height: 2, width: 40, background: C.gold, marginTop: 5, borderRadius: 2 }} />
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: C.textSub, fontSize: 18, cursor: 'pointer' }}>✕</button>
        </div>

        {error && (
          <div style={{ background: '#2d1515', border: `1px solid #fc818140`, borderRadius: 7, padding: '10px 14px', color: '#fc8181', fontSize: 13, margin: '14px 0' }}>
            {error}
          </div>
        )}

        <form onSubmit={submit} style={{ marginTop: 18 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <Field label="Order Number *">
              <Input required value={form.order_number} onChange={e => set('order_number', e.target.value)} placeholder="ORD-2024-001" />
            </Field>
            <Field label="Channel">
              <Select value={form.channel} onChange={e => set('channel', e.target.value)}>
                {CHANNELS.map(c => <option key={c} value={c}>{c.charAt(0).toUpperCase()+c.slice(1)}</option>)}
              </Select>
            </Field>
            <Field label="Customer Name *">
              <Input required value={form.customer_name} onChange={e => set('customer_name', e.target.value)} placeholder="Aditi Sharma" />
            </Field>
            <Field label="Customer Phone">
              <Input value={form.customer_phone} onChange={e => set('customer_phone', e.target.value)} placeholder="9876540001" />
            </Field>
            <Field label="Category">
              <Select value={form.category} onChange={e => set('category', e.target.value)}>
                <option value="">Select category</option>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </Select>
            </Field>
            <Field label="SKU">
              <Input value={form.sku} onChange={e => set('sku', e.target.value)} placeholder="TOP-FW-M-WH" />
            </Field>
            <Field label="Product Name *" style={{ gridColumn: '1/-1' }}>
              <Input required value={form.product_name} onChange={e => set('product_name', e.target.value)} placeholder="Floral Wrap Top" />
            </Field>
            <Field label="Size">
              <Select value={form.size} onChange={e => set('size', e.target.value)}>
                <option value="">—</option>
                {SIZES.map(s => <option key={s} value={s}>{s}</option>)}
              </Select>
            </Field>
            <Field label="Colour">
              <Input value={form.colour} onChange={e => set('colour', e.target.value)} placeholder="White" />
            </Field>
            <Field label="Quantity *">
              <Input type="number" min="1" required value={form.quantity} onChange={e => set('quantity', e.target.value)} />
            </Field>
            <Field label="Priority">
              <Select value={form.priority} onChange={e => set('priority', e.target.value)}>
                {['urgent','high','normal','low'].map(p => <option key={p} value={p}>{p.charAt(0).toUpperCase()+p.slice(1)}</option>)}
              </Select>
            </Field>
            <Field label="Zone">
              <Select value={form.zone} onChange={e => set('zone', e.target.value)}>
                {ZONES.map(z => <option key={z} value={z}>Zone {z}</option>)}
              </Select>
            </Field>
            <Field label="Rack Location">
              <Input value={form.rack_location} onChange={e => set('rack_location', e.target.value)} placeholder="A-12" />
            </Field>
            <Field label="Assign Picker">
              <Select value={form.assigned_picker} onChange={e => set('assigned_picker', e.target.value)}>
                <option value="">Unassigned</option>
                {pickers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </Select>
            </Field>
            <Field label="Assign Packer">
              <Select value={form.assigned_packer} onChange={e => set('assigned_packer', e.target.value)}>
                <option value="">Unassigned</option>
                {packers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </Select>
            </Field>
            <Field label="Courier">
              <Select value={form.courier} onChange={e => set('courier', e.target.value)}>
                <option value="">Select courier</option>
                {COURIERS.map(c => <option key={c} value={c}>{c}</option>)}
              </Select>
            </Field>
            <Field label="Expected Dispatch">
              <Input type="datetime-local" value={form.expected_dispatch} onChange={e => set('expected_dispatch', e.target.value)} />
            </Field>
            <Field label="Notes" style={{ gridColumn: '1/-1' }}>
              <Textarea value={form.notes} onChange={e => set('notes', e.target.value)} placeholder="Any special instructions…" />
            </Field>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 22 }}>
            <Btn type="button" variant="ghost" onClick={onClose}>Cancel</Btn>
            <Btn type="submit" variant="primary" disabled={loading}>{loading ? 'Creating…' : 'Create Order'}</Btn>
          </div>
        </form>
      </div>
    </div>
  );
}
