import Modal from '../ui/Modal';
import { ORDER_STATUSES, STATUS_CONFIG, canAdvanceStatus } from '../../lib/constants';

export default function StatusChangeModal({ isOpen, onClose, order, onUpdate }) {
  if (!order) return null;

  const currentIndex = ORDER_STATUSES.indexOf(order.status);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Change Status" maxWidth="max-w-sm">
      <div className="space-y-2">
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
          Current status: <strong className="text-gray-900 dark:text-white">{STATUS_CONFIG[order.status]?.label}</strong>
        </p>

        {ORDER_STATUSES.map((status, index) => {
          const config = STATUS_CONFIG[status];
          const isCurrent = status === order.status;
          const canAdvance = canAdvanceStatus(order.status, status);
          const isPast = index < currentIndex;

          return (
            <button
              key={status}
              onClick={() => canAdvance && onUpdate(order.id, status)}
              disabled={!canAdvance}
              className={`
                w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-all duration-200
                ${isCurrent
                  ? 'bg-brand-50 dark:bg-brand-900/20 border-2 border-brand-500 cursor-default'
                  : canAdvance
                  ? 'bg-gray-50 dark:bg-gray-800 border-2 border-transparent hover:border-brand-300 dark:hover:border-brand-700 cursor-pointer'
                  : 'bg-gray-50 dark:bg-gray-800/50 border-2 border-transparent opacity-50 cursor-not-allowed'
                }
              `}
            >
              <span className={`w-3 h-3 rounded-full ${config.dot} ${isPast ? 'opacity-40' : ''}`} />
              <span className={`text-sm font-medium ${isCurrent ? 'text-brand-700 dark:text-brand-400' : 'text-gray-700 dark:text-gray-300'}`}>
                {config.label}
              </span>
              {isCurrent && (
                <span className="ml-auto text-xs font-medium text-brand-600 dark:text-brand-400">
                  Current
                </span>
              )}
              {isPast && (
                <span className="ml-auto text-xs text-gray-400">
                  Done
                </span>
              )}
            </button>
          );
        })}
      </div>
    </Modal>
  );
}
