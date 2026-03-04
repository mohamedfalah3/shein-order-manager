import { useState } from 'react';
import Modal from '../ui/Modal';
import { Package } from 'lucide-react';

export default function BatchUpdateModal({ isOpen, onClose, onSubmit, count }) {
  const [trackingNumber, setTrackingNumber] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const updates = {
        status: 'ordered',
        tracking_number: trackingNumber || null,
      };
      await onSubmit(updates);
      setTrackingNumber('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Batch Update" maxWidth="max-w-md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex items-center gap-3 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
          <Package size={20} className="text-blue-500" />
          <p className="text-sm text-blue-700 dark:text-blue-400">
            Updating <strong>{count}</strong> order{count !== 1 ? 's' : ''} to
            <strong> "Ordered"</strong> status
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
            Tracking Number (optional)
          </label>
          <input
            type="text"
            value={trackingNumber}
            onChange={(e) => setTrackingNumber(e.target.value)}
            className="input"
            placeholder="Enter tracking number"
          />
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary">
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="btn-primary disabled:opacity-50"
          >
            {submitting ? 'Updating...' : `Update ${count} Orders`}
          </button>
        </div>
      </form>
    </Modal>
  );
}
