import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import API from '../api/axios';
import Spinner from '../components/Spinner';
import BidModal from '../components/BidModal';
import { useAuth } from '../context/AuthContext';

export default function ProjectDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [bids, setBids] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bidModal, setBidModal] = useState(false);
  const [bidLoading, setBidLoading] = useState(false);
  const [accepting, setAccepting] = useState(null);
  const [funding, setFunding] = useState(null);
  const [releasing, setReleasing] = useState(null);

  const clientId = project?.client?._id?.toString?.() || project?.client?.toString?.();
  const isClient = user?.role === 'client' && clientId === user?.id;

  const fetchProject = async () => {
    try {
      const { data } = await API.get(`/projects/${id}`);
      setProject(data.project);
    } catch (err) {
      toast.error('Project not found');
      setProject(null);
    } finally {
      setLoading(false);
    }
  };

  const fetchBids = async () => {
    if (!user) return;
    try {
      const { data } = await API.get(`/bids/project/${id}`);
      setBids(data.bids || []);
    } catch {
      setBids([]);
    }
  };

  useEffect(() => {
    fetchProject();
  }, [id]);

  useEffect(() => {
    if (user && project) fetchBids();
  }, [user, project]);

  const handleBid = async (payload) => {
    setBidLoading(true);
    try {
      await API.post('/bids/place', payload);
      toast.success('Bid placed!');
      setBidModal(false);
      fetchBids();
      fetchProject();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to place bid');
    } finally {
      setBidLoading(false);
    }
  };

  const handleAcceptBid = async (bidId) => {
    setAccepting(bidId);
    try {
      await API.post('/bids/accept', { bidId });
      toast.success('Bid accepted! Escrow created. Fund to proceed.');
      fetchBids();
      fetchProject();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to accept bid');
    } finally {
      setAccepting(null);
    }
  };

  const handleFundEscrow = async (escrowId) => {
    setFunding(escrowId);
    try {
      await API.post('/escrow/fund', { escrowId });
      toast.success('Escrow funded!');
      fetchProject();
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
      toast.success('Payment released to freelancer!');
      fetchProject();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    } finally {
      setReleasing(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-24 flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen pt-24 text-center">
        <p className="text-slate-500">Project not found</p>
        <Link to="/projects" className="text-indigo-600 mt-4 inline-block">Browse Projects</Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-16 px-4">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card p-8 mb-8"
        >
          <div className="flex flex-wrap justify-between gap-4 mb-4">
            <span className="px-3 py-1 rounded-full bg-indigo-100 text-indigo-600 text-sm font-medium">
              {project.category}
            </span>
            <span className="text-2xl font-bold text-indigo-600">${project.budget}</span>
          </div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-800 mb-4">{project.title}</h1>
          <p className="text-slate-600 whitespace-pre-wrap">{project.description}</p>
          {project.skills?.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-4">
              {project.skills.map((s) => (
                <span key={s} className="px-2 py-1 bg-slate-100 rounded text-sm">{s}</span>
              ))}
            </div>
          )}
          <div className="mt-6 pt-6 border-t border-slate-100 flex items-center gap-3">
            <Link to={`/profile/${project.client?._id}`} className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-indigo-500 flex items-center justify-center text-white font-semibold">
                {project.client?.name?.[0]}
              </div>
              <div>
                <p className="font-medium text-slate-800">{project.client?.name}</p>
                <p className="text-sm text-slate-500">{project.client?.email}</p>
              </div>
            </Link>
          </div>

          {user?.role === 'freelancer' && project.status === 'open' && (
            <button
              onClick={() => setBidModal(true)}
              className="mt-6 btn-primary"
            >
              Place Bid
            </button>
          )}
        </motion.div>

        {isClient && bids.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="card p-6 mb-8"
          >
            <h2 className="text-xl font-bold text-slate-800 mb-4">Bids ({bids.length})</h2>
            <div className="space-y-4">
              {bids.map((bid) => (
                <div
                  key={bid._id}
                  className="flex items-center justify-between p-4 rounded-xl bg-slate-50 border border-slate-100"
                >
                  <div className="flex items-center gap-4">
                    <Link to={`/profile/${bid.freelancer?._id}`} className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-indigo-500 flex items-center justify-center text-white font-semibold">
                        {bid.freelancer?.name?.[0]}
                      </div>
                      <div>
                        <p className="font-semibold text-slate-800">{bid.freelancer?.name}</p>
                        <p className="text-indigo-600 font-bold">${bid.amount}</p>
                        <p className="text-sm text-slate-600 mt-1 max-w-md truncate">{bid.proposal}</p>
                      </div>
                    </Link>
                  </div>
                  {bid.status === 'pending' && project.status === 'open' && (
                    <button
                      onClick={() => handleAcceptBid(bid._id)}
                      disabled={!!accepting}
                      className="btn-primary text-sm py-2"
                    >
                      {accepting === bid._id ? 'Accepting...' : 'Accept Bid'}
                    </button>
                  )}
                  {bid.status === 'accepted' && (
                    <span className="px-3 py-1 rounded-full bg-green-100 text-green-700 text-sm font-medium">
                      Accepted
                    </span>
                  )}
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {!user && project.status === 'open' && (
          <p className="text-center text-slate-500">
            <Link to="/login" className="text-indigo-600">Login</Link> to place a bid
          </p>
        )}
      </div>

      <BidModal
        isOpen={bidModal}
        onClose={() => setBidModal(false)}
        project={project}
        onBid={handleBid}
        loading={bidLoading}
      />
    </div>
  );
}
