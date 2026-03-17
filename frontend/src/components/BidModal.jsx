import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function BidModal({ isOpen, onClose, project, onBid, loading }) {
  const [amount, setAmount] = useState('');
  const [proposal, setProposal] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onBid({ projectId: project._id, amount: Number(amount), proposal });
    setAmount('');
    setProposal('');
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
        >
          <div className="p-6 border-b border-slate-100">
            <h2 className="text-xl font-bold text-slate-800">Place Your Bid</h2>
            <p className="text-slate-500 mt-1">{project?.title}</p>
            <p className="text-indigo-600 font-semibold mt-1">Budget: ${project?.budget}</p>
          </div>
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Your Bid Amount ($)</label>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                min="1"
                max={project?.budget}
                className="input-field"
                placeholder="Enter amount"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Proposal</label>
              <textarea
                value={proposal}
                onChange={(e) => setProposal(e.target.value)}
                rows={4}
                className="input-field resize-none"
                placeholder="Describe your approach and why you're the best fit..."
                required
              />
            </div>
            <div className="flex gap-3 pt-2">
              <button type="button" onClick={onClose} className="flex-1 btn-secondary">
                Cancel
              </button>
              <button type="submit" disabled={loading} className="flex-1 btn-primary disabled:opacity-70 flex items-center justify-center gap-2">
                {loading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Placing...
                  </>
                ) : (
                  'Place Bid'
                )}
              </button>
            </div>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
