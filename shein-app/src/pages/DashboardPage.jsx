import StatCards from '../components/dashboard/StatCards';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import { useOrders } from '../hooks/useOrders';
import { formatUSD } from '../lib/constants';

export default function DashboardPage() {
  const { stats, loading, orders } = useOrders();

  if (loading) return <LoadingSpinner text="Loading dashboard..." />;

  // Recent orders (last 5)
  const recentOrders = orders.slice(0, 5);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Dashboard
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          Overview of your Shein order management
        </p>
      </div>

      {/* Stats */}
      <StatCards stats={stats} />

      {/* Recent Orders */}
      <div className="card p-6 animate-slide-up" style={{ animationDelay: '400ms', animationFillMode: 'both' }}>
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Recent Orders
        </h2>
        {recentOrders.length === 0 ? (
          <p className="text-sm text-gray-500 dark:text-gray-400 py-8 text-center">
            No orders yet. Create your first order!
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 dark:border-gray-800">
                  <th className="text-left py-3 px-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Customers
                  </th>
                  <th className="text-left py-3 px-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Cost
                  </th>
                  <th className="text-left py-3 px-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Sell Price
                  </th>
                  <th className="text-left py-3 px-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="text-left py-3 px-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                    Date
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {recentOrders.map((order) => {
                  const customerNames = (order.order_customers || [])
                    .map((oc) => oc.customers?.name)
                    .filter(Boolean);

                  return (
                    <tr key={order.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                      <td className="py-3 px-3 font-medium text-gray-900 dark:text-white">
                        {customerNames.length > 0
                          ? customerNames.slice(0, 2).join(', ') + (customerNames.length > 2 ? ` +${customerNames.length - 2}` : '')
                          : <span className="text-gray-400 italic">No customers</span>
                        }
                      </td>
                      <td className="py-3 px-3 text-gray-600 dark:text-gray-400">
                        {formatUSD(order.cost_price_usd)}
                      </td>
                      <td className="py-3 px-3 text-gray-600 dark:text-gray-400">
                        {formatUSD(order._totalSellUsd)}
                      </td>
                      <td className="py-3 px-3">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold
                          ${order.status === 'pending' ? 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300' : ''}
                          ${order.status === 'paid' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' : ''}
                          ${order.status === 'ordered' ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400' : ''}
                          ${order.status === 'arrived' ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400' : ''}
                          ${order.status === 'delivered' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : ''}
                        `}>
                          {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-gray-500 dark:text-gray-400">
                        {new Date(order.created_at).toLocaleDateString()}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
