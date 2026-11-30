import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import type { OrderRecord } from '../../types';
import { formatNprPrice } from '../../utils/format';

const ORDER_STATUSES = ['Pending', 'Confirmed', 'Preparing', 'Ready', 'Completed', 'Cancelled'];

export function AdminOrders() {
  const { getToken } = useAuth();
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const token = await getToken();
      const res = await fetch('/api/admin/orders', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setOrders(data.orders || []);
    } finally {
      setLoading(false);
    }
  }, [getToken]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const updateOrder = async (id: number, patch: Record<string, unknown>) => {
    const token = await getToken();
    await fetch(`/api/admin/orders/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(patch),
    });
    await loadOrders();
  };

  const filtered =
    statusFilter === 'All' ? orders : orders.filter((o) => o.orderStatus === statusFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[#30221D]">Order Management</h1>
          <p className="text-sm text-[#30221D]/70 mt-1">
            Confirm inquiries, update preparation progress, and record final NPR totals.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {['All', ...ORDER_STATUSES].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
                statusFilter === st
                  ? 'bg-[#70452F] text-[#FFFDF8]'
                  : 'bg-[#FFFDF8] border border-[#70452F]/15 text-[#30221D]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="glass-card p-8 text-sm text-[#70452F]">Loading orders...</div>
      ) : filtered.length === 0 ? (
        <div className="glass-card p-10 text-center text-sm text-[#30221D]/70">
          No orders match this status.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((order) => (
            <div key={order.id} className="glass-card p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold text-[#70452F] tabular-nums">
                    #KB-{order.id} · {order.fulfillmentMethod} · Preferred Date:{' '}
                    {order.preferredDate}
                  </p>
                  <h2 className="mt-1 font-display text-xl font-semibold text-[#30221D]">
                    {order.customerName}
                  </h2>
                  <p className="text-xs text-[#30221D]/70 tabular-nums">
                    {order.customerPhone}
                    {order.customerEmail ? ` · ${order.customerEmail}` : ''}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <select
                    aria-label={`Order status for #KB-${order.id}`}
                    value={order.orderStatus}
                    onChange={(e) => updateOrder(order.id, { orderStatus: e.target.value })}
                    className="rounded-xl border border-[#70452F]/25 bg-[#FFFDF8] px-3 py-2 text-xs font-semibold text-[#30221D]"
                  >
                    {ORDER_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>

                  <div className="text-right">
                    <p className="text-[11px] text-[#30221D]/60">Total (NPR)</p>
                    <p className="text-sm font-semibold tabular-nums">
                      {formatNprPrice(order.totalAmount) || 'Confirming'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-[#70452F]/10 space-y-1.5 text-sm">
                {order.items.map((item) => (
                  <div key={item.id} className="flex flex-wrap justify-between gap-2">
                    <span>
                      <span className="font-medium">{item.productName}</span> ({item.selectedSize}) ×{' '}
                      <span className="tabular-nums">{item.quantity}</span>
                      {item.customization ? ` — "${item.customization}"` : ''}
                    </span>
                    <span className="text-xs text-[#30221D]/70 tabular-nums">
                      {formatNprPrice(item.unitPrice) || 'Quote pending'}
                    </span>
                  </div>
                ))}
                {order.notes && (
                  <p className="text-xs text-[#70452F] pt-1">Customer note: {order.notes}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
