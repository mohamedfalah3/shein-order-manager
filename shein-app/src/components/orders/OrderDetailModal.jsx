import { useRef } from 'react';
import Modal from '../ui/Modal';
import { formatUSD, formatIQD, usdToIqd } from '../../lib/constants';
import { Printer, Download, Users, Package } from 'lucide-react';
import StatusBadge from '../ui/StatusBadge';
import { format } from 'date-fns';

export default function OrderDetailModal({ isOpen, onClose, order }) {
  const receiptRef = useRef(null);

  if (!order) return null;

  const orderCustomers = order.order_customers || [];
  const costUsd = Number(order.cost_price_usd || 0);
  const shippingUsd = Number(order.shipping_fee_usd || 0);
  const totalSellUsd = orderCustomers.reduce((sum, oc) => sum + Number(oc.sell_price_usd || 0), 0);
  const profit = totalSellUsd - costUsd - shippingUsd;

  const handlePrint = () => {
    const content = receiptRef.current;
    if (!content) return;

    const printWindow = window.open('', '_blank', 'width=400,height=600');
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Receipt - Order</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { font-family: 'Segoe UI', Tahoma, sans-serif; padding: 20px; color: #1a1a1a; }
          .receipt { max-width: 350px; margin: 0 auto; }
          .header { text-align: center; border-bottom: 2px dashed #ccc; padding-bottom: 12px; margin-bottom: 12px; }
          .header h1 { font-size: 18px; font-weight: 700; }
          .header p { font-size: 11px; color: #666; margin-top: 4px; }
          .info-row { display: flex; justify-content: space-between; padding: 4px 0; font-size: 12px; }
          .info-row .label { color: #666; }
          .info-row .value { font-weight: 600; }
          .section { border-bottom: 1px dashed #ddd; padding: 10px 0; }
          .section-title { font-size: 12px; font-weight: 700; text-transform: uppercase; color: #444; margin-bottom: 6px; }
          .customer-item { padding: 6px 0; border-bottom: 1px dotted #eee; }
          .customer-item:last-child { border-bottom: none; }
          .customer-name { font-weight: 600; font-size: 13px; }
          .customer-phone { font-size: 11px; color: #888; }
          .customer-price { font-size: 12px; margin-top: 2px; }
          .total-section { border-top: 2px dashed #ccc; padding-top: 10px; margin-top: 10px; }
          .total-row { display: flex; justify-content: space-between; padding: 3px 0; font-size: 13px; }
          .total-row.grand { font-size: 15px; font-weight: 700; border-top: 1px solid #333; padding-top: 8px; margin-top: 4px; }
          .profit-positive { color: #16a34a; }
          .profit-negative { color: #dc2626; }
          .footer { text-align: center; margin-top: 16px; font-size: 10px; color: #999; }
          @media print { body { padding: 0; } }
        </style>
      </head>
      <body>
        ${content.innerHTML}
        <script>window.onload = function() { window.print(); }</script>
      </body>
      </html>
    `);
    printWindow.document.close();
  };

  const handleDownload = () => {
    const content = receiptRef.current;
    if (!content) return;

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Receipt - Order</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { font-family: 'Segoe UI', Tahoma, sans-serif; padding: 20px; color: #1a1a1a; }
          .receipt { max-width: 350px; margin: 0 auto; }
          .header { text-align: center; border-bottom: 2px dashed #ccc; padding-bottom: 12px; margin-bottom: 12px; }
          .header h1 { font-size: 18px; font-weight: 700; }
          .header p { font-size: 11px; color: #666; margin-top: 4px; }
          .info-row { display: flex; justify-content: space-between; padding: 4px 0; font-size: 12px; }
          .info-row .label { color: #666; }
          .info-row .value { font-weight: 600; }
          .section { border-bottom: 1px dashed #ddd; padding: 10px 0; }
          .section-title { font-size: 12px; font-weight: 700; text-transform: uppercase; color: #444; margin-bottom: 6px; }
          .customer-item { padding: 6px 0; border-bottom: 1px dotted #eee; }
          .customer-item:last-child { border-bottom: none; }
          .customer-name { font-weight: 600; font-size: 13px; }
          .customer-phone { font-size: 11px; color: #888; }
          .customer-price { font-size: 12px; margin-top: 2px; }
          .total-section { border-top: 2px dashed #ccc; padding-top: 10px; margin-top: 10px; }
          .total-row { display: flex; justify-content: space-between; padding: 3px 0; font-size: 13px; }
          .total-row.grand { font-size: 15px; font-weight: 700; border-top: 1px solid #333; padding-top: 8px; margin-top: 4px; }
          .profit-positive { color: #16a34a; }
          .profit-negative { color: #dc2626; }
          .footer { text-align: center; margin-top: 16px; font-size: 10px; color: #999; }
        </style>
      </head>
      <body>
        ${content.innerHTML}
      </body>
      </html>
    `;

    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `receipt-${format(new Date(order.created_at), 'yyyy-MM-dd')}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Order Details"
      maxWidth="max-w-lg"
    >
      <div className="space-y-4">
        {/* Action buttons */}
        <div className="flex items-center gap-2 justify-end">
          <button
            onClick={handlePrint}
            className="btn-secondary text-sm flex items-center gap-1.5"
          >
            <Printer size={14} />
            Print
          </button>
          <button
            onClick={handleDownload}
            className="btn-primary text-sm flex items-center gap-1.5"
          >
            <Download size={14} />
            Download
          </button>
        </div>

        {/* Order summary */}
        <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-4 border border-gray-100 dark:border-gray-700">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Package size={16} className="text-brand-500" />
              <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">Order Info</span>
            </div>
            <StatusBadge status={order.status} />
          </div>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400">Cost</p>
              <p className="font-bold text-gray-900 dark:text-white">{formatIQD(usdToIqd(costUsd))} IQD</p>
              <p className="text-xs text-gray-400">{formatUSD(costUsd)}</p>
            </div>
            {shippingUsd > 0 && (
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Shipping</p>
                <p className="font-bold text-orange-600 dark:text-orange-400">{formatIQD(usdToIqd(shippingUsd))} IQD</p>
                <p className="text-xs text-gray-400">{formatUSD(shippingUsd)}</p>
              </div>
            )}
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400">Total Sell</p>
              <p className="font-bold text-gray-900 dark:text-white">{formatUSD(totalSellUsd)}</p>
              <p className="text-xs text-gray-400">{formatIQD(usdToIqd(totalSellUsd))} IQD</p>
            </div>
            <div>
              <p className="text-xs text-gray-500 dark:text-gray-400">Profit</p>
              <p className={`font-bold ${profit >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                {formatIQD(usdToIqd(profit))} IQD
              </p>
              <p className="text-xs text-gray-400">{formatUSD(profit)}</p>
            </div>
          </div>
          {order.notes && (
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-3 border-t border-gray-200 dark:border-gray-700 pt-2">
              Notes: {order.notes}
            </p>
          )}
          <p className="text-xs text-gray-400 mt-2">
            Created: {format(new Date(order.created_at), 'MMM d, yyyy h:mm a')}
          </p>
        </div>

        {/* Customers list */}
        <div>
          <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2">
            <Users size={16} />
            Customers ({orderCustomers.length})
          </h3>
          {orderCustomers.length === 0 ? (
            <p className="text-sm text-gray-400 dark:text-gray-500 py-4 text-center border border-dashed border-gray-200 dark:border-gray-700 rounded-xl">
              No customers assigned to this order.
            </p>
          ) : (
            <div className="space-y-2">
              {orderCustomers.map((oc) => {
                const customer = oc.customers;
                return (
                  <div
                    key={oc.id}
                    className="flex items-center justify-between gap-3 p-3 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-xl"
                  >
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white text-sm">
                        {customer?.name || 'Unknown'}
                      </p>
                      {customer?.phone && (
                        <p className="text-xs text-gray-500 dark:text-gray-400">{customer.phone}</p>
                      )}
                      {customer?.address && (
                        <p className="text-xs text-gray-400">{customer.address}</p>
                      )}
                      {oc.notes && (
                        <p className="text-xs text-gray-400 mt-0.5">{oc.notes}</p>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-gray-900 dark:text-white">
                        {formatUSD(oc.sell_price_usd)}
                      </p>
                      <p className="text-xs text-gray-400">
                        {formatIQD(usdToIqd(oc.sell_price_usd))} IQD
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Hidden printable receipt */}
        <div className="hidden">
          <div ref={receiptRef}>
            <div className="receipt">
              <div className="header">
                <h1>SHEIN ORDER RECEIPT</h1>
                <p>{format(new Date(order.created_at), 'MMMM d, yyyy · h:mm a')}</p>
                <p>Status: {order.status.charAt(0).toUpperCase() + order.status.slice(1)}</p>
              </div>

              <div className="section">
                <div className="info-row">
                  <span className="label">Cost:</span>
                  <span className="value">{formatIQD(usdToIqd(costUsd))} IQD ({formatUSD(costUsd)})</span>
                </div>
                {shippingUsd > 0 && (
                  <div className="info-row">
                    <span className="label">Shipping:</span>
                    <span className="value">{formatIQD(usdToIqd(shippingUsd))} IQD ({formatUSD(shippingUsd)})</span>
                  </div>
                )}
                {order.notes && (
                  <div className="info-row">
                    <span className="label">Notes:</span>
                    <span className="value">{order.notes}</span>
                  </div>
                )}
              </div>

              <div className="section">
                <div className="section-title">Customers ({orderCustomers.length})</div>
                {orderCustomers.map((oc) => {
                  const customer = oc.customers;
                  return (
                    <div key={oc.id} className="customer-item">
                      <div className="customer-name">{customer?.name || 'Unknown'}</div>
                      {customer?.phone && <div className="customer-phone">{customer.phone}</div>}
                      {customer?.address && <div className="customer-phone">{customer.address}</div>}
                      <div className="customer-price">
                        {formatUSD(oc.sell_price_usd)} · {formatIQD(usdToIqd(oc.sell_price_usd))} IQD
                      </div>
                      {oc.notes && <div className="customer-phone">Note: {oc.notes}</div>}
                    </div>
                  );
                })}
              </div>

              <div className="total-section">
                <div className="total-row">
                  <span>Total Sell:</span>
                  <span>{formatUSD(totalSellUsd)} · {formatIQD(usdToIqd(totalSellUsd))} IQD</span>
                </div>
                <div className="total-row">
                  <span>Total Cost:</span>
                  <span>{formatUSD(costUsd + shippingUsd)} · {formatIQD(usdToIqd(costUsd + shippingUsd))} IQD</span>
                </div>
                <div className={`total-row grand ${profit >= 0 ? 'profit-positive' : 'profit-negative'}`}>
                  <span>Profit:</span>
                  <span>{formatUSD(profit)} · {formatIQD(usdToIqd(profit))} IQD</span>
                </div>
              </div>

              <div className="footer">
                <p>Shein Order Manager</p>
                <p>Generated on {format(new Date(), 'MMMM d, yyyy')}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Close */}
        <div className="flex justify-end pt-2">
          <button onClick={onClose} className="btn-secondary">
            Close
          </button>
        </div>
      </div>
    </Modal>
  );
}
