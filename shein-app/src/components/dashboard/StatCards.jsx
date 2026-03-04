import {
  ShoppingBag,
  Clock,
  Package,
  CheckCircle2,
  DollarSign,
  Banknote,
  TrendingUp,
} from 'lucide-react';
import { formatUSD, formatIQD, usdToIqd } from '../../lib/constants';

const statCards = [
  {
    key: 'total',
    label: 'Total Orders',
    icon: ShoppingBag,
    color: 'from-blue-500 to-blue-600',
    bg: 'bg-blue-50 dark:bg-blue-900/20',
    text: 'text-blue-600 dark:text-blue-400',
    format: (v) => v,
  },
  {
    key: 'pending',
    label: 'Pending',
    icon: Clock,
    color: 'from-amber-500 to-amber-600',
    bg: 'bg-amber-50 dark:bg-amber-900/20',
    text: 'text-amber-600 dark:text-amber-400',
    format: (v) => v,
  },
  {
    key: 'arrived',
    label: 'Arrived',
    icon: Package,
    color: 'from-orange-500 to-orange-600',
    bg: 'bg-orange-50 dark:bg-orange-900/20',
    text: 'text-orange-600 dark:text-orange-400',
    format: (v) => v,
  },
  {
    key: 'delivered',
    label: 'Delivered',
    icon: CheckCircle2,
    color: 'from-green-500 to-green-600',
    bg: 'bg-green-50 dark:bg-green-900/20',
    text: 'text-green-600 dark:text-green-400',
    format: (v) => v,
  },
  {
    key: 'totalRevenue',
    label: 'Revenue (USD)',
    icon: DollarSign,
    color: 'from-indigo-500 to-indigo-600',
    bg: 'bg-indigo-50 dark:bg-indigo-900/20',
    text: 'text-indigo-600 dark:text-indigo-400',
    format: (v) => formatUSD(v),
  },
  {
    key: 'totalRevenueIQD',
    label: 'Revenue (IQD)',
    icon: Banknote,
    color: 'from-violet-500 to-violet-600',
    bg: 'bg-violet-50 dark:bg-violet-900/20',
    text: 'text-violet-600 dark:text-violet-400',
    format: (v) => `${formatIQD(v)} IQD`,
  },
  {
    key: 'totalProfit',
    label: 'Profit (Delivered)',
    icon: TrendingUp,
    color: 'from-emerald-500 to-emerald-600',
    bg: 'bg-emerald-50 dark:bg-emerald-900/20',
    text: 'text-emerald-600 dark:text-emerald-400',
    format: (v) => `${formatIQD(usdToIqd(v))} IQD`,
  },
];

export default function StatCards({ stats }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {statCards.map((card, index) => {
        const Icon = card.icon;
        return (
          <div
            key={card.key}
            className="card card-hover p-5 animate-slide-up"
            style={{ animationDelay: `${index * 60}ms`, animationFillMode: 'both' }}
          >
            <div className="flex items-start justify-between">
              <div className="space-y-2">
                <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  {card.label}
                </p>
                <p className={`text-2xl font-bold ${card.text}`}>
                  {card.format(stats[card.key])}
                </p>
              </div>
              <div className={`p-2.5 rounded-xl ${card.bg}`}>
                <Icon size={20} className={card.text} />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
