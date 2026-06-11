import React from 'react';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { format } from 'date-fns';
import { C, STATUS_META } from '../utils/tokens';
import { Card, SectionLabel, GoldDivider, StatusBadge, EmptyState } from './UI';

// ── KPI strip ─────────────────────────────────────────────────
const KPI = [
  { key: 'total',              label: 'Total',          icon: '📦', color: C.text        },
  { key: 'received',           label: 'Received',       icon: '🔔', color: C.received    },
  { key: 'picking',            label: 'Picking',        icon: '🔍', color: C.picking     },
  { key: 'packing',            label: 'Packing',        icon: '📫', color: C.packing     },
  { key: 'packed',             label: 'Packed',         icon: '✉️', color: C.packed      },
  { key: 'dispatched',         label: 'Dispatched',     icon: '🚚', color: C.dispatched  },
  { key: 'delivered',          label: 'Delivered',      icon: '✅', color: C.delivered   },
  { key: 'overdue',            label: 'Overdue',        icon: '⚠️', color: '#fc8181'     },
  { key: 'urgent_open',        label: 'Urgent Open',    icon: '⚡', color: '#f0a04b'     },
  { key: 'received_last_hour', label: 'Received /hr',   icon: '↓',  color: C.gold        },
  { key: 'packed_last_hour',   label: 'Packed /hr',     icon: '↑',  color: C.gold        },
  { key: 'dispatched_last_hour', label: 'Dispatched /hr', icon: '→', color: C.gold       },
];

export function KpiStrip({ stats }) {
  if (!stats) return null;
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px,1fr))', gap: 10 }}>
      {KPI.map(k => (
        <div key={k.key} style={{
          background: C.surface, border: `1px solid ${C.border}`,
          borderRadius: 9, padding: '14px 16px',
          borderLeft: `3px solid ${k.color}`,
        }}>
          <div style={{ fontSize: 11, color: C.textSub, marginBottom: 6 }}>{k.icon} {k.label}</div>
          <div style={{ fontSize: 26, fontWeight: 700, color: k.color, lineHeight: 1, fontFamily: "'DM Mono',monospace" }}>
            {stats[k.key] ?? 0}
          </div>
        </div>
      ))}
    </div>
  );
}

// ── Pipeline bar ──────────────────────────────────────────────
export function Pipeline({ stats }) {
  if (!stats) return null;
  const steps = ['received','picking','picked','packing','packed','dispatched','delivered'];
  return (
    <Card>
      <SectionLabel>Order Pipeline</SectionLabel>
      <GoldDivider />
      <div style={{ display: 'flex', alignItems: 'stretch', gap: 0, overflowX: 'auto' }}>
        {steps.map((s, i) => {
          const m   = STATUS_META[s];
          const val = parseInt(stats[s] || 0);
          const isLast = i === steps.length - 1;
          return (
            <React.Fragment key={s}>
              <div style={{ flex: 1, textAlign: 'center', minWidth: 80 }}>
                <div style={{
                  fontSize: 28, fontWeight: 800, color: m.color,
                  fontFamily: "'DM Mono',monospace", lineHeight: 1
                }}>{val}</div>
                <div style={{ fontSize: 10.5, color: C.textSub, marginTop: 4, letterSpacing: '0.05em' }}>
                  {m.label.toUpperCase()}
                </div>
                <div style={{ height: 2, background: m.color, marginTop: 10, opacity: val > 0 ? 0.5 : 0.1 }} />
              </div>
              {!isLast && (
                <div style={{ color: C.border, fontSize: 16, alignSelf: 'center', padding: '0 2px' }}>›</div>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </Card>
  );
}

// ── Hourly trend chart ────────────────────────────────────────
const TOOLTIP_STYLE = {
  contentStyle: { background: C.surface, border: `1px solid ${C.border}`, borderRadius: 8, fontSize: 12 },
  labelStyle:   { color: C.textSub },
  itemStyle:    { fontSize: 12 },
};

export function HourlyChart({ trend }) {
  if (!trend?.length) return <EmptyState message="Hourly snapshots build up over time — data appears after the first hour." />;

  const data = trend.map(d => ({
    time:        format(new Date(d.snapped_at), 'HH:mm'),
    Received:    parseInt(d.received_count   || 0),
    Picking:     parseInt(d.picking_count    || 0),
    Packed:      parseInt(d.packed_count     || 0),
    Dispatched:  parseInt(d.dispatched_count || 0),
    Delivered:   parseInt(d.delivered_count  || 0),
  }));

  const series = [
    ['Received',  C.received  ],
    ['Picking',   C.picking   ],
    ['Packed',    C.packed    ],
    ['Dispatched',C.dispatched],
    ['Delivered', C.delivered ],
  ];

  return (
    <>
      <SectionLabel>Status Counts — Last 24 Snapshots</SectionLabel>
      <ResponsiveContainer width="100%" height={220}>
        <AreaChart data={data}>
          <defs>
            {series.map(([k, c]) => (
              <linearGradient key={k} id={`g${k}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor={c} stopOpacity={0.25} />
                <stop offset="95%" stopColor={c} stopOpacity={0}    />
              </linearGradient>
            ))}
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke={C.border} />
          <XAxis dataKey="time" stroke={C.muted} tick={{ fill: C.textSub, fontSize: 11 }} />
          <YAxis stroke={C.muted} tick={{ fill: C.textSub, fontSize: 11 }} />
          <Tooltip {...TOOLTIP_STYLE} />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          {series.map(([k, c]) => (
            <Area key={k} type="monotone" dataKey={k} stroke={c}
              fill={`url(#g${k})`} strokeWidth={1.5} dot={false} />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    </>
  );
}

export function ThroughputChart({ trend }) {
  if (!trend?.length) return null;
  const data = trend.map(d => ({
    time:       format(new Date(d.snapped_at), 'HH:mm'),
    'Rcv /hr':  parseInt(d.new_orders_this_hour  || 0),
    'Pack /hr': parseInt(d.packed_this_hour       || 0),
    'Disp /hr': parseInt(d.dispatched_this_hour   || 0),
  }));

  return (
    <>
      <SectionLabel style={{ marginTop: 24 }}>Hourly Throughput</SectionLabel>
      <ResponsiveContainer width="100%" height={160}>
        <BarChart data={data} barGap={2}>
          <CartesianGrid strokeDasharray="3 3" stroke={C.border} />
          <XAxis dataKey="time" stroke={C.muted} tick={{ fill: C.textSub, fontSize: 11 }} />
          <YAxis stroke={C.muted} tick={{ fill: C.textSub, fontSize: 11 }} />
          <Tooltip {...TOOLTIP_STYLE} />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Bar dataKey="Rcv /hr"  fill={C.received}   radius={[3,3,0,0]} />
          <Bar dataKey="Pack /hr" fill={C.gold}        radius={[3,3,0,0]} />
          <Bar dataKey="Disp /hr" fill={C.dispatched}  radius={[3,3,0,0]} />
        </BarChart>
      </ResponsiveContainer>
    </>
  );
}

// ── Activity feed ─────────────────────────────────────────────
export function ActivityFeed({ activity }) {
  if (!activity?.length) return <EmptyState message="No activity yet." />;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 340, overflowY: 'auto' }}>
      {activity.map(a => {
        const m = STATUS_META[a.new_status] || {};
        return (
          <div key={a.id} style={{
            padding: '9px 12px', background: C.panel, borderRadius: 7,
            borderLeft: `2px solid ${m.color || C.border}`,
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
              <span style={{ fontSize: 12.5, color: C.text, fontWeight: 500 }}>
                <span style={{ color: C.gold, fontFamily: "'DM Mono',monospace", fontSize: 11 }}>{a.order_number}</span>
                {' · '}{a.action_label}
              </span>
              <span style={{ fontSize: 11, color: C.textSub, whiteSpace: 'nowrap' }}>
                {format(new Date(a.created_at), 'dd MMM HH:mm')}
              </span>
            </div>
            <div style={{ fontSize: 11, color: C.textSub, marginTop: 2 }}>
              {a.product_name} · {a.performed_by}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ── Staff productivity ────────────────────────────────────────
export function StaffTable({ staffStats }) {
  if (!staffStats?.length) return <EmptyState message="No staff data." />;

  const ROLE_COLOR = { picker: C.picking, packer: C.packing, dispatcher: C.dispatched, supervisor: C.gold };

  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
        <thead>
          <tr style={{ borderBottom: `1px solid ${C.border}` }}>
            {['Name','Role','Shift','Picked (total)','Packed (total)','Picked /hr','Packed /hr'].map(h => (
              <th key={h} style={{ padding: '8px 12px', textAlign: 'left', color: C.textSub, fontSize: 10.5, fontWeight: 700, letterSpacing: '0.08em', whiteSpace: 'nowrap' }}>
                {h.toUpperCase()}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {staffStats.map(s => (
            <tr key={s.id} style={{ borderBottom: `1px solid ${C.border}18` }}>
              <td style={td}><span style={{ color: C.text, fontWeight: 500 }}>{s.name}</span></td>
              <td style={td}>
                <span style={{ color: ROLE_COLOR[s.role] || C.textSub, fontSize: 11, fontWeight: 600, letterSpacing: '0.05em', textTransform: 'capitalize' }}>
                  {s.role}
                </span>
              </td>
              <td style={{ ...td, color: C.textSub, textTransform: 'capitalize' }}>{s.shift}</td>
              <td style={{ ...td, fontFamily: "'DM Mono',monospace", color: C.picking   }}>{s.total_picked  || 0}</td>
              <td style={{ ...td, fontFamily: "'DM Mono',monospace", color: C.packing   }}>{s.total_packed  || 0}</td>
              <td style={{ ...td, fontFamily: "'DM Mono',monospace", color: C.gold      }}>{s.picked_last_hour || 0}</td>
              <td style={{ ...td, fontFamily: "'DM Mono',monospace", color: C.gold      }}>{s.packed_last_hour || 0}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const td = { padding: '9px 12px', verticalAlign: 'middle' };
