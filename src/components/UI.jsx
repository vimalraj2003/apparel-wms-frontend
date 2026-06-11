import React from 'react';
import { C, STATUS_META, PRIORITY_META } from '../utils/tokens';

export function StatusBadge({ status, size = 'sm' }) {
  const m   = STATUS_META[status] || STATUS_META.received;
  const pad = size === 'sm' ? '2px 9px' : '4px 12px';
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 5,
      padding: pad, borderRadius: 20, fontSize: size === 'sm' ? 11 : 13,
      fontWeight: 600, fontFamily: "'DM Sans', sans-serif",
      background: m.color + '18', color: m.color,
      border: `1px solid ${m.color}30`,
      whiteSpace: 'nowrap',
    }}>
      <span style={{ width: 5, height: 5, borderRadius: '50%', background: m.color, flexShrink: 0 }} />
      {m.label}
    </span>
  );
}

export function PriorityBadge({ priority }) {
  const m = PRIORITY_META[priority] || PRIORITY_META.normal;
  return (
    <span style={{
      padding: '2px 7px', borderRadius: 4, fontSize: 10.5,
      fontWeight: 700, letterSpacing: '0.06em',
      background: m.bg, color: m.color,
    }}>
      {m.label}
    </span>
  );
}

export function Card({ children, style = {} }) {
  return (
    <div style={{
      background: C.surface, border: `1px solid ${C.border}`,
      borderRadius: 10, padding: 20, ...style
    }}>
      {children}
    </div>
  );
}

export function SectionLabel({ children, style = {} }) {
  return (
    <div style={{
      fontSize: 10.5, fontWeight: 700, letterSpacing: '0.12em',
      color: C.textSub, textTransform: 'uppercase', marginBottom: 14, ...style
    }}>
      {children}
    </div>
  );
}

export function GoldDivider() {
  return <div style={{ height: 1, background: `linear-gradient(90deg, ${C.gold}40, transparent)`, margin: '0 0 18px' }} />;
}

export function Spinner() {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: 48 }}>
      <div style={{
        width: 28, height: 28, borderRadius: '50%',
        border: `2px solid ${C.border}`,
        borderTopColor: C.gold,
        animation: 'spin 0.8s linear infinite',
      }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

export function EmptyState({ message = 'No data' }) {
  return (
    <div style={{ textAlign: 'center', padding: '40px 0', color: C.textSub, fontSize: 13 }}>
      {message}
    </div>
  );
}

// Form elements
export function Field({ label, children, style = {} }) {
  return (
    <div style={{ ...style }}>
      <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: C.textSub, marginBottom: 5, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
        {label}
      </label>
      {children}
    </div>
  );
}

const inputBase = {
  width: '100%', padding: '8px 11px', borderRadius: 7, fontSize: 13,
  background: C.panel, border: `1px solid ${C.border}`, color: C.text,
  fontFamily: "'DM Sans', sans-serif",
};

export function Input(props) {
  return <input style={inputBase} {...props} />;
}

export function Select({ children, ...props }) {
  return <select style={{ ...inputBase, cursor: 'pointer' }} {...props}>{children}</select>;
}

export function Textarea(props) {
  return <textarea style={{ ...inputBase, resize: 'vertical', minHeight: 68 }} {...props} />;
}

export function Btn({ variant = 'ghost', children, style = {}, ...props }) {
  const variants = {
    primary: { background: C.gold,    color: '#0d0d0f', border: 'none', fontWeight: 700 },
    danger:  { background: '#2d1515', color: '#fc8181', border: `1px solid #fc818130` },
    ghost:   { background: C.muted,   color: C.text,    border: `1px solid ${C.border}` },
    advance: { background: '#0e2318', color: '#68d391', border: `1px solid #68d39130` },
  };
  return (
    <button style={{
      padding: '6px 13px', borderRadius: 7, fontSize: 12.5, fontWeight: 600,
      cursor: 'pointer', fontFamily: "'DM Sans', sans-serif",
      ...variants[variant], ...style
    }} {...props}>
      {children}
    </button>
  );
}
