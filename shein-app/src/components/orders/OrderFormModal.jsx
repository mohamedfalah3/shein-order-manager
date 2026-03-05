import { useState, useEffect, useMemo } from 'react';
import Modal from '../ui/Modal';
import { iqdToUsd, usdToIqd, formatIQD, formatUSD, USD_TO_IQD_RATE } from '../../lib/constants';
import { Calculator, Banknote, DollarSign, Truck } from 'lucide-react';

export default function OrderFormModal({ isOpen, onClose, onSubmit, order }) {
  const [form, setForm] = useState({
    notes: '',
    cost_price_iqd: '',
    sell_price_usd: '',
    shipping_fee_iqd: '',
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (order) {
      setForm({
        notes: order.notes || '',
        cost_price_iqd: String(Math.round(Number(order.cost_price_usd || 0) * USD_TO_IQD_RATE) || ''),
        sell_price_usd: String(Number(order.sell_price_usd || 0) || ''),
        shipping_fee_iqd: String(Math.round(Number(order.shipping_fee_usd || 0) * USD_TO_IQD_RATE) || ''),
      });
    } else {
      setForm({
        notes: '',
        cost_price_iqd: '',
        sell_price_usd: '',
        shipping_fee_iqd: '',
      });
    }
  }, [order, isOpen]);

  const preview = useMemo(() => {
    const costIqd = Number(form.cost_price_iqd) || 0;
    const sellUsd = Number(form.sell_price_usd) || 0;
    const shippingIqd = Number(form.shipping_fee_iqd) || 0;
    const costUsd = iqdToUsd(costIqd);
    const shippingUsd = iqdToUsd(shippingIqd);
    const sellIqd = usdToIqd(sellUsd);
    const profitIqd = sellIqd - costIqd - shippingIqd;
    return { costUsd, sellUsd, shippingUsd, sellIqd, profitIqd, shippingIqd };
  }, [form.cost_price_iqd, form.sell_price_usd, form.shipping_fee_iqd]);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const submitData = {
        notes: form.notes || null,
        cost_price_usd: iqdToUsd(Number(form.cost_price_iqd) || 0),
        sell_price_usd: Number(form.sell_price_usd) || 0,
        shipping_fee_usd: iqdToUsd(Number(form.shipping_fee_iqd) || 0),
      };
      await onSubmit(submitData);
    } finally {
      setSubmitting(false);
    }
  };

  const isValid = Number(form.cost_price_iqd) > 0;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={order ? 'Edit Order' : 'New Order'}
      maxWidth="max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Cost Price */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
            Cost Price (IQD) *
          </label>
          <div className="relative">
            <Banknote size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="number"
              step="1"
              min="0"
              value={form.cost_price_iqd}
              onChange={handleChange('cost_price_iqd')}
              className="input pl-9"
              placeholder="0"
              required
            />
          </div>
        </div>

        {/* Shipping Fee (IQD) */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
            Shipping Fee (IQD)
          </label>
          <div className="relative">
            <Truck size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="number"
              step="1"
              min="0"
              value={form.shipping_fee_iqd}
              onChange={handleChange('shipping_fee_iqd')}
              className="input pl-9"
              placeholder="0"
            />
          </div>
          {Number(form.shipping_fee_iqd) > 0 && (
            <p className="text-xs text-gray-400 mt-1 pl-1">= {formatUSD(iqdToUsd(Number(form.shipping_fee_iqd)))} USD</p>
          )}
        </div>

        {/* Sell Price (USD) */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
            Sell Price (USD)
          </label>
          <div className="relative">
            <DollarSign size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="number"
              step="0.01"
              min="0"
              value={form.sell_price_usd}
              onChange={handleChange('sell_price_usd')}
              className="input pl-9"
              placeholder="0.00"
            />
          </div>
          {Number(form.sell_price_usd) > 0 && (
            <p className="text-xs text-gray-400 mt-1 pl-1">= {formatIQD(usdToIqd(Number(form.sell_price_usd)))} IQD</p>
          )}
        </div>

        {/* Notes */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
            Notes
          </label>
          <textarea
            value={form.notes}
            onChange={handleChange('notes')}
            className="input resize-none"
            rows={2}
            placeholder="Optional notes (size, color, etc.)"
          />
        </div>

        {/* Live Preview */}
        {Number(form.cost_price_iqd) > 0 && (
          <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-4 border border-gray-100 dark:border-gray-700">
            <div className="flex items-center gap-2 mb-3">
              <Calculator size={16} className="text-brand-500" />
              <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                Preview
              </span>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-0.5">Cost (USD)</p>
                <p className="text-sm font-bold text-gray-900 dark:text-white">{formatUSD(preview.costUsd)}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-0.5">Cost (IQD)</p>
                <p className="text-sm font-bold text-gray-900 dark:text-white">{formatIQD(form.cost_price_iqd)} IQD</p>
              </div>
              {Number(form.shipping_fee_iqd) > 0 && (
                <div className="col-span-2">
                  <p className="text-xs text-gray-500 dark:text-gray-400 mb-0.5">Shipping Fee</p>
                  <p className="text-sm font-bold text-orange-600 dark:text-orange-400">{formatIQD(form.shipping_fee_iqd)} IQD ({formatUSD(preview.shippingUsd)})</p>
                </div>
              )}
              {Number(form.sell_price_usd) > 0 && (
                <>
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-0.5">Sell (USD)</p>
                    <p className="text-sm font-bold text-brand-600 dark:text-brand-400">{formatUSD(preview.sellUsd)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-0.5">Sell (IQD)</p>
                    <p className="text-sm font-bold text-brand-600 dark:text-brand-400">{formatIQD(preview.sellIqd)} IQD</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-0.5">Profit (IQD)</p>
                    <p className={`text-sm font-bold ${preview.profitIqd >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                      {formatIQD(preview.profitIqd)} IQD
                    </p>
                  </div>
                </>
              )}
            </div>

          </div>
        )}

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary">
            Cancel
          </button>
          <button
            type="submit"
            disabled={!isValid || submitting}
            className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitting ? 'Saving...' : order ? 'Update Order' : 'Create Order'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
