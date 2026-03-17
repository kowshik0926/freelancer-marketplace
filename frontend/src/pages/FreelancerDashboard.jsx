import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import API from '../api/axios';
import Spinner from '../components/Spinner';

export default function FreelancerDashboard() {
  const [bids, setBids] = useState([]);
  const [escrows, setEscrows] = useState([]);
  const [totalEarnings, setTotalEarnings] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetch = async () => {
    setLoading(true);
    try {
      const [bidsRes, escRes] = await Promise.all([
        API.get('/bids/my'),
        API.get('/escrow/freelancer'),
      ]);
      setBids(bidsRes.data.bids || []);
      setEscrows(escRes.data.escrows || []);
      setTotalEarnings(escRes.data.totalEarnings || 0);
    } catch (err) {
      toast.error('Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetch(); }, []);

  const pending = bids.filter((b) => b.status === 'pending');
  const accepted = bids.filter((b) => b.status === 'accepted');

  return (
    <div className="min-h-screen pt-24 pb-16 px-4">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold text-slate-800">Freelancer Dashboard</h1>
          <p className="text-slate-600 mt-1">Track your bids and earnings</p>
        </motion.div>

        {loading ? (
          <div className="flex justify-center py-20"><Spinner size="lg" /></div>
        ) : (
          <>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="grid sm:grid-cols-3 gap-4 mb-8"
            >
              <div className="card p-6">
                <p className="text-slate-500 text-sm font-medium">Pending Bids</p>
                <p className="text-3xl font-bold text-indigo-600 mt-1">{pending.length}</p>
              </div>
              <div className="card p-6">
                <p className="text-slate-500 text-sm font-medium">Accepted Bids</p>
                <p className="text-3xl font-bold text-amber-600 mt-1">{accepted.length}</p>
              </div>
              <div className="card p-6">
                <p className="text-slate-500 text-sm font-medium">Total Earnings</p>
                <p className="text-3xl font-bold text-green-600 mt-1">${totalEarnings}</p>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="card p-6 mb-8"
            >
              <h2 className="text-xl font-bold text-slate-800 mb-4">My Bids</h2>
              {bids.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-slate-500 mb-4">No bids yet. Browse projects to get started!</p>
                  <Link to="/projects" className="btn-primary inline-block">
                    Browse Projects
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {bids.map((b) => (
                    <Link
                      key={b._id}
                      to={`/projects/${b.project?._id}`}
                      className="block p-4 rounded-xl hover:bg-slate-50 transition"
                    >
                      <div className="flex justify-between items-start flex-wrap gap-2">
                        <div>
                          <h3 className="font-semibold text-slate-800">{b.project?.title}</h3>
                          <p className="text-indigo-600 font-bold">Your bid: ${b.amount}</p>
                          <p className="text-sm text-slate-500 truncate max-w-md">{b.proposal}</p>
                        </div>
                        <span
                          className={`px-3 py-1 rounded-full text-sm font-medium ${
                            b.status === 'pending'
                              ? 'bg-indigo-100 text-indigo-600'
                              : b.status === 'accepted'
                              ? 'bg-green-100 text-green-700'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {b.status}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </motion.div>

            {escrows.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="card p-6"
              >
                <h2 className="text-xl font-bold text-slate-800 mb-4">Payment History</h2>
                <div className="space-y-4">
                  {escrows.map((e) => (
                    <div
                      key={e._id}
                      className="flex items-center justify-between p-4 rounded-xl bg-slate-50"
                    >
                      <div>
                        <p className="font-semibold text-slate-800">{e.project?.title}</p>
                        <p className="text-indigo-600 font-bold">${e.amount}</p>
                        <p className="text-sm text-slate-500">
                          Client: {e.client?.name} - {e.status}
                        </p>
                      </div>
                      {e.status === 'released' && (
                        <span className="px-3 py-1 rounded-full bg-green-100 text-green-700 text-sm font-medium">
                          Paid
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
