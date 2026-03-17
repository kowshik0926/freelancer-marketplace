import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import API from '../api/axios';
import Spinner from '../components/Spinner';
import CreateProjectModal from '../components/CreateProjectModal';

export default function ClientDashboard() {
  const [projects, setProjects] = useState([]);
  const [escrows, setEscrows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [funding, setFunding] = useState(null);
  const [releasing, setReleasing] = useState(null);

  const fetch = async () => {
    setLoading(true);
    try {
      const [projRes, escRes] = await Promise.all([
        API.get('/projects/my'),
        API.get('/escrow/client'),
      ]);
      setProjects(projRes.data.projects || []);
      setEscrows(escRes.data.escrows || []);
    } catch (err) {
      toast.error('Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetch(); }, []);

  const handleCreate = async (data) => {
    setCreating(true);
    try {
      await API.post('/projects', data);
      toast.success('Project created!');
      setModal(false);
      fetch();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create');
    } finally {
      setCreating(false);
    }
  };

  const handleFund = async (escrowId) => {
    setFunding(escrowId);
    try {
      await API.post('/escrow/fund', { escrowId });
      toast.success('Escrow funded!');
      fetch();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    } finally {
      setFunding(null);
    }
  };

  const handleRelease = async (escrowId) => {
    setReleasing(escrowId);
    try {
      await API.post('/escrow/release', { escrowId });
      toast.success('Payment released!');
      fetch();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    } finally {
      setReleasing(null);
    }
  };

  const openProjects = projects.filter((p) => p.status === 'open');
  const inProgress = projects.filter((p) => p.status === 'in-progress');
  const completed = projects.filter((p) => p.status === 'completed');

  return (
    <div className="min-h-screen pt-24 pb-16 px-4">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8"
        >
          <div>
            <h1 className="text-3xl font-bold text-slate-800">Client Dashboard</h1>
            <p className="text-slate-600 mt-1">Manage your projects and payments</p>
          </div>
          <button onClick={() => setModal(true)} className="btn-primary">
            + Post Project
          </button>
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
                <p className="text-slate-500 text-sm font-medium">Open Projects</p>
                <p className="text-3xl font-bold text-indigo-600 mt-1">{openProjects.length}</p>
              </div>
              <div className="card p-6">
                <p className="text-slate-500 text-sm font-medium">In Progress</p>
                <p className="text-3xl font-bold text-amber-600 mt-1">{inProgress.length}</p>
              </div>
              <div className="card p-6">
                <p className="text-slate-500 text-sm font-medium">Completed</p>
                <p className="text-3xl font-bold text-green-600 mt-1">{completed.length}</p>
              </div>
            </motion.div>

            {escrows.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="card p-6 mb-8"
              >
                <h2 className="text-xl font-bold text-slate-800 mb-4">Escrow & Payments</h2>
                <div className="space-y-4">
                  {escrows.map((e) => (
                    <div
                      key={e._id}
                      className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-slate-50"
                    >
                      <div>
                        <p className="font-semibold text-slate-800">{e.project?.title}</p>
                        <p className="text-indigo-600 font-bold">${e.amount}</p>
                        <p className="text-sm text-slate-500">
                          Freelancer: {e.freelancer?.name} • Status: {e.status}
                        </p>
                      </div>
                      {e.status === 'pending' && (
                        <button
                          onClick={() => handleFund(e._id)}
                          disabled={!!funding}
                          className="btn-primary text-sm"
                        >
                          {funding === e._id ? 'Funding...' : 'Fund Escrow'}
                        </button>
                      )}
                      {e.status === 'funded' && (
                        <button
                          onClick={() => handleRelease(e._id)}
                          disabled={!!releasing}
                          className="btn-primary text-sm bg-green-600"
                        >
                          {releasing === e._id ? 'Releasing...' : 'Release Payment'}
                        </button>
                      )}
                      {e.status === 'released' && (
                        <span className="px-3 py-1 rounded-full bg-green-100 text-green-700 text-sm font-medium">
                          Completed
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="card p-6"
            >
              <h2 className="text-xl font-bold text-slate-800 mb-4">My Projects</h2>
              {projects.length === 0 ? (
                <p className="text-slate-500 text-center py-8">No projects yet. Post your first project!</p>
              ) : (
                <div className="space-y-4">
                  {projects.map((p) => (
                    <Link
                      key={p._id}
                      to={`/projects/${p._id}`}
                      className="block p-4 rounded-xl hover:bg-slate-50 transition"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-semibold text-slate-800">{p.title}</h3>
                          <p className="text-slate-500 text-sm">${p.budget} • {p.category}</p>
                        </div>
                        <span
                          className={`px-3 py-1 rounded-full text-sm font-medium ${
                            p.status === 'open'
                              ? 'bg-indigo-100 text-indigo-600'
                              : p.status === 'in-progress'
                              ? 'bg-amber-100 text-amber-700'
                              : 'bg-green-100 text-green-700'
                          }`}
                        >
                          {p.status}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </motion.div>
          </>
        )}
      </div>

      <CreateProjectModal
        isOpen={modal}
        onClose={() => setModal(false)}
        onSubmit={handleCreate}
        loading={creating}
      />
    </div>
  );
}
