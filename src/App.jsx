import React, { useState, useCallback, useEffect } from 'react';
import { format } from 'date-fns';
import { C } from './utils/tokens';
import { api } from './utils/api';
import { useAutoRefresh } from './hooks/useAutoRefresh';
import { Card, SectionLabel, GoldDivider, Spinner, Btn } from './components/UI';
import {
  KpiStrip, Pipeline, HourlyChart, ThroughputChart, ActivityFeed, StaffTable
} from './components/Dashboard';
import { OrdersTable } from './components/OrdersTable';
import { OrderModal }  from './components/OrderModal';
import { StaffPanel }  from './components/StaffPanel';

const TABS = ['Dashboard', 'Orders', 'Staff'];

function fmtCountdown(s) {
  const m = Math.floor(s / 60), sec = s % 60;
  return `${m}:${String(sec).padStart(2,'0')}`;
}

export default function App() {
  const [tab,       setTab]       = useState('Dashboard');
  const [showModal, setShowModal] = useState(false);
  const [staff,     setStaff]     = useState([]);
  const [filters,   setFilters]   = useState({ status:'all', priority:'all', zone:'all', channel:'all', search:'', page:1, limit:50 });

  // Load staff once
  useEffect(() => { api.getStaff().then(setStaff).catch(() => {}); }, []);

  // Dashboard — auto refresh every hour
  const dashFetch = useCallback(() => api.getDashboard(), []);
  const { data: dash, loading: dashLoading, lastRefresh, countdown, refresh: refreshDash } = useAutoRefresh(dashFetch, 3_600_000);

  // Orders — auto refresh every hour, re-runs when filters change
  const orderFetch = useCallback(() => {
    const p = Object.fromEntries(Object.entries(filters).filter(([,v]) => v && v !== 'all'));
    return api.getOrders(p);
  }, [filters]);
  const { data: ordersData, loading: ordersLoading, refresh: refreshOrders } = useAutoRefresh(orderFetch, 3_600_000);

  function refreshAll() { refreshDash(); refreshOrders(); api.getStaff().then(setStaff).catch(()=>{}); }

  return (
    <div style={{ minHeight: '100vh', background: C.bg, color: C.text }}>

      {/* ── Header ── */}
      <header style={{
        background: C.surface, borderBottom: `1px solid ${C.border}`,
        padding: '0 24px', display: 'flex', alignItems: 'center', gap: 20,
        position: 'sticky', top: 0, zIndex: 200,
      }}>
        {/* Logo mark */}
        <div style={{ padding: '14px 0', display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ position: 'relative' }}>
            <div style={{
              width: 30, height: 30, border: `2px solid ${C.gold}`,
              borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <div style={{ width: 14, height: 14, background: C.gold, borderRadius: 1 }} />
            </div>
          </div>
          <div>
            <div style={{ fontSize: 15, fontWeight: 700, color: C.text, letterSpacing: '-0.02em' }}>Apparel WMS</div>
            <div style={{ fontSize: 9.5, color: C.textSub, letterSpacing: '0.14em', fontWeight: 600 }}>WAREHOUSE · ORDER TRACKING</div>
          </div>
        </div>

        {/* Gold accent line — the signature element */}
        <div style={{ width: 1, height: 32, background: `linear-gradient(180deg, transparent, ${C.gold}, transparent)` }} />

        {/* Tabs */}
        <nav style={{ display: 'flex', gap: 2 }}>
          {TABS.map(t => (
            <button key={t} onClick={() => setTab(t)} style={{
              padding: '7px 15px', borderRadius: 7, fontSize: 13, fontWeight: 500,
              background: tab === t ? C.muted : 'transparent',
              border: tab === t ? `1px solid ${C.border}` : '1px solid transparent',
              color: tab === t ? C.text : C.textSub, cursor: 'pointer',
              transition: 'all 0.12s',
            }}>{t}</button>
          ))}
        </nav>

        {/* Right controls */}
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 16 }}>
          {/* Countdown */}
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 9.5, color: C.textSub, letterSpacing: '0.1em' }}>NEXT REFRESH</div>
            <div style={{
              fontSize: 13, fontWeight: 700, fontFamily: "'DM Mono',monospace",
              color: countdown < 300 ? '#f0a04b' : C.gold,
            }}>{fmtCountdown(countdown)}</div>
          </div>

          {lastRefresh && (
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 9.5, color: C.textSub, letterSpacing: '0.1em' }}>UPDATED</div>
              <div style={{ fontSize: 11, color: C.textSub }}>{format(lastRefresh, 'HH:mm:ss')}</div>
            </div>
          )}

          <Btn variant="ghost" onClick={refreshAll} style={{ fontSize: 12 }}>⟳ Refresh</Btn>
          <Btn variant="primary" onClick={() => setShowModal(true)}>+ New Order</Btn>
        </div>
      </header>

      {/* ── Main ── */}
      <main style={{ padding: '24px 24px', maxWidth: 1640, margin: '0 auto' }}>

        {/* ─ Dashboard tab ─ */}
        {tab === 'Dashboard' && (
          dashLoading && !dash
            ? <Spinner />
            : <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

                {/* KPI strip */}
                <KpiStrip stats={dash?.stats} />

                {/* Pipeline + charts */}
                <Pipeline stats={dash?.stats} />

                <div style={{ display: 'grid', gridTemplateColumns: '3fr 2fr', gap: 20 }}>
                  <Card>
                    <HourlyChart    trend={dash?.trend} />
                    <ThroughputChart trend={dash?.trend} />
                  </Card>
                  <Card>
                    <SectionLabel>Activity Log</SectionLabel>
                    <GoldDivider />
                    <ActivityFeed activity={dash?.activity} />
                  </Card>
                </div>

                <Card>
                  <SectionLabel>Staff Productivity</SectionLabel>
                  <GoldDivider />
                  <StaffTable staffStats={dash?.staffStats} />
                </Card>
              </div>
        )}

        {/* ─ Orders tab ─ */}
        {tab === 'Orders' && (
          <Card>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <SectionLabel style={{ marginBottom: 0 }}>All Orders</SectionLabel>
            </div>
            <GoldDivider />
            <OrdersTable
              orders={ordersData?.orders || []}
              total={ordersData?.total   || 0}
              loading={ordersLoading}
              filters={filters}
              setFilters={setFilters}
              onRefresh={refreshOrders}
              staff={staff}
            />
          </Card>
        )}

        {/* ─ Staff tab ─ */}
        {tab === 'Staff' && (
          <StaffPanel staff={staff} onRefresh={() => api.getStaff().then(setStaff)} />
        )}
      </main>

      {/* ── Modal ── */}
      {showModal && (
        <OrderModal
          staff={staff}
          onClose={() => setShowModal(false)}
          onSuccess={refreshAll}
        />
      )}
    </div>
  );
}
