import React, { useState } from 'react';
import { C } from '../utils/tokens';
import { Card, SectionLabel, GoldDivider, Field, Input, Select, Btn } from './UI';
import { api } from '../utils/api';

const ROLES  = ['picker','packer','dispatcher','supervisor'];
const SHIFTS = ['morning','afternoon','night'];

const ROLE_COLOR = { picker: C.picking, packer: C.packing, dispatcher: C.dispatched, supervisor: C.gold };

export function StaffPanel({ staff, onRefresh }) {
  const [form, setForm]       = useState({ name: '', role: 'picker', shift: 'morning' });
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');
  const [showAdd, setShowAdd] = useState(false);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  async function addStaff(e) {
    e.preventDefault();
    if (!form.name.trim()) return;
    setLoading(true); setError('');
    try {
      await api.createStaff(form);
      setForm({ name: '', role: 'picker', shift: 'morning' });
      setShowAdd(false);
      onRefresh();
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }

  const byRole = ROLES.reduce((acc, r) => {
    acc[r] = (staff || []).filter(s => s.role === r);
    return acc;
  }, {});

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <SectionLabel style={{ marginBottom: 0 }}>Staff Directory</SectionLabel>
        </div>
        <Btn variant="primary" onClick={() => setShowAdd(s => !s)} style={{ fontSize: 12 }}>
          {showAdd ? 'Cancel' : '+ Add Staff'}
        </Btn>
      </div>

      {showAdd && (
        <Card>
          <SectionLabel>New Staff Member</SectionLabel>
          <GoldDivider />
          {error && <div style={{ color: '#fc8181', fontSize: 13, marginBottom: 12 }}>{error}</div>}
          <form onSubmit={addStaff}>
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr auto', gap: 10, alignItems: 'flex-end' }}>
              <Field label="Name">
                <Input required value={form.name} onChange={e => set('name', e.target.value)} placeholder="Arjun Patel" />
              </Field>
              <Field label="Role">
                <Select value={form.role} onChange={e => set('role', e.target.value)}>
                  {ROLES.map(r => <option key={r} value={r}>{r.charAt(0).toUpperCase()+r.slice(1)}</option>)}
                </Select>
              </Field>
              <Field label="Shift">
                <Select value={form.shift} onChange={e => set('shift', e.target.value)}>
                  {SHIFTS.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase()+s.slice(1)}</option>)}
                </Select>
              </Field>
              <Btn type="submit" variant="primary" disabled={loading} style={{ alignSelf: 'flex-end' }}>
                {loading ? '…' : 'Add'}
              </Btn>
            </div>
          </form>
        </Card>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 14 }}>
        {ROLES.map(role => (
          <Card key={role}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <div style={{ width: 10, height: 10, borderRadius: '50%', background: ROLE_COLOR[role] }} />
              <SectionLabel style={{ marginBottom: 0, color: ROLE_COLOR[role] }}>
                {role.charAt(0).toUpperCase()+role.slice(1)}s
              </SectionLabel>
              <span style={{ marginLeft: 'auto', fontSize: 11, color: C.textSub }}>{byRole[role].length}</span>
            </div>
            {byRole[role].length === 0 ? (
              <div style={{ fontSize: 12, color: C.textDim }}>No {role}s added yet.</div>
            ) : byRole[role].map(s => (
              <div key={s.id} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '7px 0', borderBottom: `1px solid ${C.border}20`
              }}>
                <span style={{ fontSize: 13, color: C.text, fontWeight: 500 }}>{s.name}</span>
                <span style={{
                  fontSize: 10.5, color: C.textSub,
                  background: C.muted, padding: '2px 7px', borderRadius: 4, textTransform: 'capitalize'
                }}>{s.shift}</span>
              </div>
            ))}
          </Card>
        ))}
      </div>
    </div>
  );
}
