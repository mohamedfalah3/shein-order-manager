// Exchange rate: 1 USD = 1,350 IQD
export const USD_TO_IQD_RATE = 1350;

export const ORDER_STATUSES = ['pending', 'paid', 'ordered', 'arrived', 'delivered'];

export const STATUS_CONFIG = {
  pending: {
    label: 'Pending',
    color: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
    dot: 'bg-gray-400',
  },
  paid: {
    label: 'Paid',
    color: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
    dot: 'bg-blue-500',
  },
  ordered: {
    label: 'Ordered',
    color: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
    dot: 'bg-purple-500',
  },
  arrived: {
    label: 'Arrived',
    color: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
    dot: 'bg-orange-500',
  },
  delivered: {
    label: 'Delivered',
    color: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
    dot: 'bg-green-500',
  },
};

export function usdToIqd(usd) {
  return Number(usd) * USD_TO_IQD_RATE;
}

export function iqdToUsd(iqd) {
  return Number(iqd) / USD_TO_IQD_RATE;
}

export function calculateProfit(sellPrice, costPrice, shippingFee = 0) {
  return Number(sellPrice) - Number(costPrice) - Number(shippingFee);
}

export function formatIQD(amount) {
  return Number(amount).toLocaleString('en-US');
}

export function formatUSD(amount) {
  return `$${Number(amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function canAdvanceStatus(currentStatus, targetStatus) {
  const currentIndex = ORDER_STATUSES.indexOf(currentStatus);
  const targetIndex = ORDER_STATUSES.indexOf(targetStatus);
  return targetIndex > currentIndex;
}

export function getNextStatus(currentStatus) {
  const currentIndex = ORDER_STATUSES.indexOf(currentStatus);
  if (currentIndex < ORDER_STATUSES.length - 1) {
    return ORDER_STATUSES[currentIndex + 1];
  }
  return null;
}
