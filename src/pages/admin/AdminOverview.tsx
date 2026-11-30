import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { formatNprPrice } from '../../utils/format';
import type { OrderRecord } from '../../types';

interface OverviewResponse {
  stats: {
    totalOrders: number;
    pendingOrders: number;
    completedOrders: number;
    revenue: number;
    totalProducts: number;
    totalCustomers: number;
  };
  popularProducts: Array<{ name: string; count: number }>;
  recentOrders: OrderRecord[];
}

export function AdminOverview() {
  const { getToken } = useAuth();
  const [data, setData] = useState<OverviewResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const token = await getToken();
        const res = await fetch('/api/admin/overview', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error('Unable to load dashboard metrics.');
        const json = await res.json();
        if (active) setData(json);
      } catch (err: any) {
        if (active) setError(err?.message || 'Error loading overview.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [getToken]);

  if (loading) {
    return <div className="glass-card p-8 text-sm text-[#70452F]">Loading overview...</div>;
  }

  if (error || !data) {
    return (
      <div className="glass-card p-8 text-sm text-red-700">
        {error || 'Unable to load dashboard data.'}
      </div>
    );
  }

  const statCards = [
    { label: 'Total Orders', value: String(data.stats.totalOrders) },
    { label: 'Pending Orders', value: String(data.stats.pendingOrders) },
    { label: 'Completed Orders', value: String(data.stats.completedOrders) },
    {
      label: 'Recorded Revenue',
      value: formatNprPrice(data.stats.revenue) || 'NPR 0',
    },
    { label: 'Total Products', value: String(data.stats.totalProducts) },
    { label: 'Customers', value: String(data.stats.totalCustomers) },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[#30221D]">
            Dashboard Overview
          </h1>
          <p className="text-sm text-[#30221D]/70 mt-1">
            Monitor Khuwa Bakery orders, catalog items, and customer inquiries.
          </p>
        </div>
        <div className="flex gap-3">
          <Link
            to="/admin/products"
            className="px-4 py-2 rounded-xl bg-[#70452F] text-[#FFFDF8] text-sm font-semibold hover:bg-[#30221D]"
          >
            Manage Products
          </Link>
          <Link
            to="/admin/settings"
            className="px-4 py-2 rounded-xl border border-[#70452F]/25 bg-[#FFFDF8] text-[#30221D] text-sm font-semibold"
          >
            Business Settings
          </Link>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        {statCards.map((card) => (
          <div key={card.label} className="glass-card p-5">
            <p className="text-xs text-[#30221D]/65">{card.label}</p>
            <p className="mt-2 font-display text-2xl font-semibold text-[#30221D] tabular-nums">
              {card.value}
            </p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Recent Orders */}
        <div className="xl:col-span-8 glass-card p-6 overflow-x-auto">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-xl font-semibold text-[#30221D]">Recent Orders</h2>
            <Link to="/admin/orders" className="text-xs font-semibold text-[#70452F] hover:underline">
              View All
            </Link>
          </div>

          {data.recentOrders.length === 0 ? (
            <p className="text-sm text-[#30221D]/65 py-6">
              No orders recorded yet. Orders submitted via the storefront appear here.
            </p>
          ) : (
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#70452F]/12 text-xs text-[#30221D]/65">
                  <th className="pb-3 pr-4">Ref</th>
                  <th className="pb-3 pr-4">Customer</th>
                  <th className="pb-3 pr-4">Date</th>
                  <th className="pb-3 pr-4">Total</th>
                  <th className="pb-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#70452F]/10">
                {data.recentOrders.map((order) => (
                  <tr key={order.id}>
                    <td className="py-3 pr-4 font-medium tabular-nums">#KB-{order.id}</td>
                    <td className="py-3 pr-4">
                      <div className="font-medium text-[#30221D]">{order.customerName}</div>
                      <div className="text-xs text-[#30221D]/60 tabular-nums">
                        {order.customerPhone}
                      </div>
                    </td>
                    <td className="py-3 pr-4 text-xs tabular-nums">{order.preferredDate}</td>
                    <td className="py-3 pr-4 tabular-nums">
                      {formatNprPrice(order.totalAmount) || 'Confirming'}
                    </td>
                    <td className="py-3 text-xs font-semibold text-[#70452F]">
                      {order.orderStatus}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Popular Products */}
        <div className="xl:col-span-4 glass-card p-6">
          <h2 className="font-display text-xl font-semibold text-[#30221D] mb-4">
            Popular Creations
          </h2>
          {data.popularProducts.length === 0 ? (
            <p className="text-sm text-[#30221D]/65">
              Popular products will appear once orders are placed.
            </p>
          ) : (
            <ul className="space-y-3 text-sm">
              {data.popularProducts.map((item) => (
                <li
                  key={item.name}
                  className="flex items-center justify-between py-2 border-b border-[#70452F]/10 last:border-none"
                >
                  <span className="font-medium text-[#30221D]">{item.name}</span>
                  <span className="text-xs font-semibold text-[#70452F] tabular-nums">
                    {item.count} ordered
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
