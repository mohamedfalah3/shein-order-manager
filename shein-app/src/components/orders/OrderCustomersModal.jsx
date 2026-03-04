import { useState } from 'react';
import Modal from '../ui/Modal';
import { formatUSD, formatIQD, usdToIqd, iqdToUsd, USD_TO_IQD_RATE } from '../../lib/constants';
import { UserPlus, Trash2, Banknote, Users } from 'lucide-react';

export default function OrderCustomersModal({
  isOpen,
  onClose,
  order,
  customers = [],
  onAddCustomer,
  onUpdateCustomer,
  onRemoveCustomer,
}) {
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [sellPriceIqd, setSellPriceIqd] = useState('');
  const [customerNote, setCustomerNote] = useState('');
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editSellPriceIqd, setEditSellPriceIqd] = useState('');
  const [editNote, setEditNote] = useState('');

  if (!order) return null;

  const orderCustomers = order.order_customers || [];
  const assignedIds = orderCustomers.map((oc) => oc.customer_id);
  const availableCustomers = customers.filter((c) => !assignedIds.includes(c.id));

  const totalSellUsd = orderCustomers.reduce((sum, oc) => sum + Number(oc.sell_price_usd || 0), 0);
  const costUsd = Number(order.cost_price_usd || 0);
  const shippingUsd = Number(order.shipping_fee_usd || 0);
  const profit = totalSellUsd - costUsd - shippingUsd;

  const handleAdd = async () => {
    if (!selectedCustomerId || !sellPriceIqd) return;
    setAdding(true);
    try {
      const sellUsd = iqdToUsd(Number(sellPriceIqd));
      await onAddCustomer(order.id, selectedCustomerId, sellUsd, customerNote);
      setSelectedCustomerId('');
      setSellPriceIqd('');
      setCustomerNote('');
    } catch (err) {
      // error handled in hook
    } finally {
      setAdding(false);
    }
  };

  const handleStartEdit = (oc) => {
    setEditingId(oc.id);
    setEditSellPriceIqd(String(Math.round(Number(oc.sell_price_usd || 0) * USD_TO_IQD_RATE)));
    setEditNote(oc.notes || '');
  };

  const handleSaveEdit = async (ocId) => {
    const sellUsd = iqdToUsd(Number(editSellPriceIqd));
    await onUpdateCustomer(ocId, sellUsd, editNote);
    setEditingId(null);
  };

  const handleRemove = async (ocId) => {
    if (window.confirm('Remove this customer from the order?')) {
      await onRemoveCustomer(ocId);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Manage Order Customers"
      maxWidth="max-w-2xl"
    >
      <div className="space-y-5">
        {/* Order info summary */}
        <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-4 border border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-4">
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Cost</p>
                <p className="text-sm font-bold text-gray-900 dark:text-white">{formatIQD(usdToIqd(costUsd))} IQD</p>
                <p className="text-xs text-gray-400">{formatUSD(costUsd)}</p>
              </div>
              {shippingUsd > 0 && (
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Shipping</p>
                  <p className="text-sm font-bold text-orange-600 dark:text-orange-400">{formatIQD(usdToIqd(shippingUsd))} IQD</p>
                  <p className="text-xs text-gray-400">{formatUSD(shippingUsd)}</p>
                </div>
              )}
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Total Sell</p>
                <p className="text-sm font-bold text-gray-900 dark:text-white">{formatUSD(totalSellUsd)}</p>
                <p className="text-xs text-gray-400">{formatIQD(usdToIqd(totalSellUsd))} IQD</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-500 dark:text-gray-400">Profit</p>
              <p className={`text-sm font-bold ${profit >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                {formatIQD(usdToIqd(profit))} IQD
              </p>
            </div>
          </div>
        </div>

        {/* Current customers list */}
        <div>
          <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2">
            <Users size={16} />
            Customers ({orderCustomers.length})
          </h3>

          {orderCustomers.length === 0 ? (
            <p className="text-sm text-gray-400 dark:text-gray-500 py-4 text-center border border-dashed border-gray-200 dark:border-gray-700 rounded-xl">
              No customers yet. Add one below.
            </p>
          ) : (
            <div className="space-y-2">
              {orderCustomers.map((oc) => {
                const customer = oc.customers;
                const isEditing = editingId === oc.id;

                return (
                  <div
                    key={oc.id}
                    className="flex items-center justify-between gap-3 p-3 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900 dark:text-white text-sm">
                        {customer?.name || 'Unknown'}
                      </p>
                      {customer?.phone && (
                        <p className="text-xs text-gray-500 dark:text-gray-400">{customer.phone}</p>
                      )}
                      {!isEditing && oc.notes && (
                        <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">{oc.notes}</p>
                      )}
                    </div>

                    {isEditing ? (
                      <div className="flex items-center gap-2">
                        <div className="relative w-32">
                          <Banknote size={14} className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400" />
                          <input
                            type="number"
                            step="1"
                            min="0"
                            value={editSellPriceIqd}
                            onChange={(e) => setEditSellPriceIqd(e.target.value)}
                            className="input pl-7 py-1.5 text-sm"
                            placeholder="IQD"
                          />
                        </div>
                        <input
                          type="text"
                          value={editNote}
                          onChange={(e) => setEditNote(e.target.value)}
                          className="input py-1.5 text-sm w-24"
                          placeholder="Note"
                        />
                        <button
                          onClick={() => handleSaveEdit(oc.id)}
                          className="text-xs font-medium text-brand-600 hover:text-brand-700 px-2 py-1"
                        >
                          Save
                        </button>
                        <button
                          onClick={() => setEditingId(null)}
                          className="text-xs text-gray-400 hover:text-gray-600 px-1 py-1"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-gray-900 dark:text-white">
                          {formatUSD(oc.sell_price_usd)}
                        </span>
                        <span className="text-xs text-gray-400">
                          ({formatIQD(usdToIqd(oc.sell_price_usd))} IQD)
                        </span>
                        <button
                          onClick={() => handleStartEdit(oc)}
                          className="p-1 rounded text-gray-400 hover:text-brand-500 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                          title="Edit sell price"
                        >
                          <Banknote size={14} />
                        </button>
                        <button
                          onClick={() => handleRemove(oc.id)}
                          className="p-1 rounded text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                          title="Remove customer"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Add customer form */}
        {availableCustomers.length > 0 ? (
          <div className="border-t border-gray-100 dark:border-gray-700 pt-4">
            <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2">
              <UserPlus size={16} />
              Add Customer
            </h3>
            <div className="flex flex-col sm:flex-row gap-2">
              <select
                value={selectedCustomerId}
                onChange={(e) => setSelectedCustomerId(e.target.value)}
                className="input flex-1"
              >
                <option value="">Select customer...</option>
                {availableCustomers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}{c.phone ? ` (${c.phone})` : ''}
                  </option>
                ))}
              </select>
              <div>
                <div className="relative w-full sm:w-32">
                  <Banknote size={14} className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="number"
                    step="1"
                    min="0"
                    value={sellPriceIqd}
                    onChange={(e) => setSellPriceIqd(e.target.value)}
                    className="input pl-7"
                    placeholder="Price IQD"
                  />
                </div>
                {Number(sellPriceIqd) > 0 && (
                  <p className="text-xs text-gray-400 mt-0.5 pl-1">= {formatUSD(iqdToUsd(Number(sellPriceIqd)))}</p>
                )}
              </div>
              <input
                type="text"
                value={customerNote}
                onChange={(e) => setCustomerNote(e.target.value)}
                className="input w-full sm:w-28"
                placeholder="Note (opt)"
              />
              <button
                onClick={handleAdd}
                disabled={!selectedCustomerId || !sellPriceIqd || adding}
                className="btn-primary whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {adding ? '...' : 'Add'}
              </button>
            </div>
          </div>
        ) : (
          customers.length === 0 && (
            <p className="text-sm text-gray-400 dark:text-gray-500 text-center py-2">
              No customers in your database yet. Add customers from the Customers page first.
            </p>
          )
        )}

        {/* Close */}
        <div className="flex justify-end pt-2">
          <button onClick={onClose} className="btn-secondary">
            Done
          </button>
        </div>
      </div>
    </Modal>
  );
}
