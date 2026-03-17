import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import API from '../api/axios';
import Spinner from '../components/Spinner';
import BidModal from '../components/BidModal';
import { useAuth } from '../context/AuthContext';

export default function Projects() {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [bidModal, setBidModal] = useState({ open: false, project: null });
  const [bidLoading, setBidLoading] = useState(false);

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 9, sortBy, sortOrder: 'desc' });
      if (search) params.append('search', search);
      if (category) params.append('category', category);
      const { data } = await API.get(`/projects?${params}`);
      setProjects(data.projects);
      setPagination(data.pagination || {});
    } catch (err) {
      toast.error('Failed to load projects');
      setProjects([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, [page, sortBy, category]);

  const handleSearch = (e) => {
    e?.preventDefault?.();
    setPage(1);
    fetchProjects();
  };

  const handleBid = async (payload) => {
    setBidLoading(true);
    try {
      await API.post('/bids/place', payload);
      toast.success('Bid placed successfully!');
      setBidModal({ open: false, project: null });
      fetchProjects();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to place bid');
    } finally {
      setBidLoading(false);
    }
  };

  const categories = ['Web Development', 'Mobile App', 'Design', 'Writing', 'Marketing', 'Other'];

  return (
    <div className="min-h-screen pt-24 pb-16 px-4">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold text-slate-800 mb-2">Browse Projects</h1>
          <p className="text-slate-600">Find projects that match your skills</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-8 flex flex-col md:flex-row gap-4"
        >
          <form onSubmit={handleSearch} className="flex gap-2 flex-1">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by title, skills, category..."
              className="input-field flex-1"
            />
            <button type="submit" className="btn-primary">Search</button>
          </form>
          <select
            value={category}
            onChange={(e) => { setCategory(e.target.value); setPage(1); }}
            className="input-field max-w-[200px]"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="input-field max-w-[180px]"
          >
            <option value="createdAt">Newest</option>
            <option value="budget">Budget</option>
          </select>
        </motion.div>

        {loading ? (
          <div className="flex justify-center py-20">
            <Spinner size="lg" />
          </div>
        ) : projects.length === 0 ? (
          <div className="text-center py-20 text-slate-500">
            No projects found. Try adjusting your filters.
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project, i) => (
              <motion.div
                key={project._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="card group"
              >
                <Link to={`/projects/${project._id}`} className="block p-6">
                  <div className="flex justify-between items-start mb-2">
                    <span className="text-xs px-2 py-1 rounded-full bg-indigo-100 text-indigo-600">
                      {project.category}
                    </span>
                    <span className="text-lg font-bold text-indigo-600">${project.budget}</span>
                  </div>
                  <h2 className="text-lg font-bold text-slate-800 group-hover:text-indigo-600 transition truncate">
                    {project.title}
                  </h2>
                  <p className="text-slate-600 text-sm mt-2 line-clamp-2">{project.description}</p>
                  {project.skills?.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-3">
                      {project.skills.slice(0, 3).map((s) => (
                        <span key={s} className="text-xs px-2 py-0.5 bg-slate-100 rounded">
                          {s}
                        </span>
                      ))}
                    </div>
                  )}
                </Link>
                {user?.role === 'freelancer' && project.status === 'open' && (
                  <div className="px-6 pb-6">
                    <button
                      onClick={() => setBidModal({ open: true, project })}
                      className="w-full btn-primary"
                    >
                      Place Bid
                    </button>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        )}

        {pagination.pages > 1 && (
          <div className="flex justify-center gap-2 mt-8">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="px-4 py-2 rounded-lg border disabled:opacity-50 hover:bg-slate-50"
            >
              Prev
            </button>
            <span className="px-4 py-2 text-slate-600">
              {page} / {pagination.pages}
            </span>
            <button
              onClick={() => setPage((p) => Math.min(pagination.pages, p + 1))}
              disabled={page >= pagination.pages}
              className="px-4 py-2 rounded-lg border disabled:opacity-50 hover:bg-slate-50"
            >
              Next
            </button>
          </div>
        )}
      </div>

      <BidModal
        isOpen={bidModal.open}
        onClose={() => setBidModal({ open: false, project: null })}
        project={bidModal.project}
        onBid={handleBid}
        loading={bidLoading}
      />
    </div>
  );
}
