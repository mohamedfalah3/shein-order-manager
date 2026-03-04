import { format } from 'date-fns';
import {
  Edit3,
  Trash2,
  ArrowRight,
  PackageCheck,
  Users,
  Eye,
} from 'lucide-react';
import StatusBadge from '../ui/StatusBadge';
import { formatUSD, formatIQD, usdToIqd } from '../../lib/constants';

export default function OrderTable({
  orders,
  selectedIds,
  onToggleSelect,
  onToggleSelectAll,
  onEdit,
  onDelete,
  onStatusChange,
  onMarkReceived,
  onManageCustomers,
  onViewOrder,
}) {
  const allSelected = orders.length > 0 && selectedIds.length === orders.length;

  return (
    <div className="card overflow-hidden animate-fade-in">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800">
              <th className="py-3 px-4 text-left">
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={onToggleSelectAll}
                  className="w-4 h-4 rounded border-gray-300 text-brand-600 focus:ring-brand-500 dark:border-gray-600 dark:bg-gray-800"
                />
              </th>
              <th className="py-3 px-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Customers
              </th>
              <th className="py-3 px-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Cost (IQD)
              </th>
              <th className="py-3 px-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Total Sell
              </th>
              <th className="py-3 px-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Profit (IQD)
              </th>
              <th className="py-3 px-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Status
              </th>
              <th className="py-3 px-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Created
              </th>
              <th className="py-3 px-4 text-right text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
            {orders.map((order) => {
              const isDelivered = order.status === 'delivered';
              const isArrived = order.status === 'arrived';
              const isSelected = selectedIds.includes(order.id);
              const customerCount = order._customerCount || 0;
              const customerNames = (order.order_customers || [])
                .map((oc) => oc.customers?.name)
                .filter(Boolean);

              return (
                <tr
                  key={order.id}
                  className={`
                    transition-colors duration-150
                    ${isSelected ? 'bg-brand-50/50 dark:bg-brand-900/10' : 'hover:bg-gray-50 dark:hover:bg-gray-800/50'}
                    ${isDelivered ? 'opacity-75' : ''}
                  `}
                >
                  <td className="py-3 px-4">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => onToggleSelect(order.id)}
                      className="w-4 h-4 rounded border-gray-300 text-brand-600 focus:ring-brand-500 dark:border-gray-600 dark:bg-gray-800"
                    />
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => onManageCustomers(order)}
                        className="flex items-center gap-1.5 text-left group"
                        title="Manage customers"
                      >
                        {customerCount > 0 ? (
                          <div>
                            <div className="flex items-center gap-1.5">
                              <Users size={14} className="text-brand-500" />
                              <span className="font-medium text-gray-900 dark:text-white group-hover:text-brand-600 transition-colors">
                                {customerNames.slice(0, 2).join(', ')}
                                {customerCount > 2 && <span className="text-gray-400"> +{customerCount - 2}</span>}
                              </span>
                            </div>
                            <span className="text-xs text-gray-400">{customerCount} customer{customerCount !== 1 ? 's' : ''}</span>
                          </div>
                        ) : (
                          <span className="text-gray-400 italic group-hover:text-brand-500 transition-colors flex items-center gap-1">
                            <Users size={14} />
                            Add customers
                          </span>
                        )}
                      </button>
                    </div>
                  </td>
                  <td className="py-3 px-4 font-medium text-gray-900 dark:text-white">
                    {formatIQD(order._costIqd)} IQD
                    <span className="block text-xs text-gray-400">{formatUSD(order.cost_price_usd)}</span>
                  </td>
                  <td className="py-3 px-4 font-medium text-gray-900 dark:text-white">
                    {formatUSD(order._totalSellUsd)}
                    {order._totalSellUsd > 0 && (
                      <span className="block text-xs text-gray-400">{formatIQD(order._totalSellIqd)} IQD</span>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <span className={`font-medium ${order._profitUsd >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                      {formatIQD(order._profitIqd)} IQD
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <StatusBadge status={order.status} />
                  </td>
                  <td className="py-3 px-4 text-gray-500 dark:text-gray-400">
                    {format(new Date(order.created_at), 'MMM d, yyyy')}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center justify-end gap-1">
                      {isArrived && (
                        <button
                          onClick={() => onMarkReceived(order.id)}
                          className="p-1.5 rounded-lg text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 transition-colors"
                          title="Mark as Received"
                        >
                          <PackageCheck size={16} />
                        </button>
                      )}
                      {!isDelivered && (
                        <>
                          <button
                            onClick={() => onViewOrder(order)}
                            className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-brand-600 transition-colors"
                            title="View Order Details"
                          >
                            <Eye size={16} />
                          </button>
                          <button
                            onClick={() => onManageCustomers(order)}
                            className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-brand-600 transition-colors"
                            title="Manage Customers"
                          >
                            <Users size={16} />
                          </button>
                          <button
                            onClick={() => onStatusChange(order)}
                            className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-brand-600 transition-colors"
                            title="Change status"
                          >
                            <ArrowRight size={16} />
                          </button>
                          <button
                            onClick={() => onEdit(order)}
                            className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-brand-600 transition-colors"
                            title="Edit"
                          >
                            <Edit3 size={16} />
                          </button>
                        </>
                      )}
                      <button
                        onClick={() => onDelete(order.id)}
                        className="p-1.5 rounded-lg text-gray-500 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600 transition-colors"
                        title="Delete"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div className="px-4 py-3 bg-gray-50 dark:bg-gray-800/30 border-t border-gray-100 dark:border-gray-800 text-xs text-gray-500 dark:text-gray-400">
        Showing {orders.length} order{orders.length !== 1 ? 's' : ''}
        {selectedIds.length > 0 && ` · ${selectedIds.length} selected`}
      </div>
    </div>
  );
}
