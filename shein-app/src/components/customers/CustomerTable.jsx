import { format } from 'date-fns';
import { Edit3, Trash2, Phone, MapPin, ShoppingBag } from 'lucide-react';

export default function CustomerTable({ customers, onEdit, onDelete, orderCounts }) {
  return (
    <div className="card overflow-hidden animate-fade-in">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-800">
              <th className="py-3 px-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Name
              </th>
              <th className="py-3 px-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Phone
              </th>
              <th className="py-3 px-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Address
              </th>
              <th className="py-3 px-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Orders
              </th>
              <th className="py-3 px-4 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Added
              </th>
              <th className="py-3 px-4 text-right text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
            {customers.map((customer) => (
              <tr
                key={customer.id}
                className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors duration-150"
              >
                <td className="py-3 px-4">
                  <span className="font-medium text-gray-900 dark:text-white">
                    {customer.name}
                  </span>
                  {customer.notes && (
                    <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5 truncate max-w-[200px]">
                      {customer.notes}
                    </p>
                  )}
                </td>
                <td className="py-3 px-4 text-gray-600 dark:text-gray-400">
                  {customer.phone ? (
                    <span className="flex items-center gap-1.5">
                      <Phone size={13} className="text-gray-400" />
                      {customer.phone}
                    </span>
                  ) : (
                    <span className="text-gray-400 italic">—</span>
                  )}
                </td>
                <td className="py-3 px-4 text-gray-600 dark:text-gray-400">
                  {customer.address ? (
                    <span className="flex items-center gap-1.5">
                      <MapPin size={13} className="text-gray-400" />
                      <span className="truncate max-w-[180px]">{customer.address}</span>
                    </span>
                  ) : (
                    <span className="text-gray-400 italic">—</span>
                  )}
                </td>
                <td className="py-3 px-4">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300">
                    <ShoppingBag size={12} />
                    {orderCounts[customer.id] || 0}
                  </span>
                </td>
                <td className="py-3 px-4 text-gray-500 dark:text-gray-400">
                  {format(new Date(customer.created_at), 'MMM d, yyyy')}
                </td>
                <td className="py-3 px-4">
                  <div className="flex items-center justify-end gap-1">
                    <button
                      onClick={() => onEdit(customer)}
                      className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-brand-600 transition-colors"
                      title="Edit"
                    >
                      <Edit3 size={16} />
                    </button>
                    <button
                      onClick={() => onDelete(customer.id)}
                      className="p-1.5 rounded-lg text-gray-500 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600 transition-colors"
                      title="Delete"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div className="px-4 py-3 bg-gray-50 dark:bg-gray-800/30 border-t border-gray-100 dark:border-gray-800 text-xs text-gray-500 dark:text-gray-400">
        {customers.length} customer{customers.length !== 1 ? 's' : ''}
      </div>
    </div>
  );
}
