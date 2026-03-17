import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [mobile, setMobile] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setOpen(false);
    setMobile(false);
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-lg border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="text-xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
            Freelancer<span className="text-slate-700">Hub</span>
          </Link>

          <div className="hidden md:flex items-center gap-6">
            <Link to="/projects" className="text-slate-600 hover:text-indigo-600 font-medium transition">
              Projects
            </Link>
            {user ? (
              <>
                <Link
                  to={user.role === 'client' ? '/dashboard/client' : '/dashboard/freelancer'}
                  className="text-slate-600 hover:text-indigo-600 font-medium transition"
                >
                  Dashboard
                </Link>
                <div className="relative">
                  <button
                    onClick={() => setOpen(!open)}
                    className="flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-slate-100 transition"
                  >
                    <div className="w-8 h-8 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 flex items-center justify-center text-white font-semibold text-sm">
                      {user.name?.[0]?.toUpperCase()}
                    </div>
                    <span className="font-medium text-slate-700">{user.name}</span>
                    <svg className={`w-4 h-4 transition ${open ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                  <AnimatePresence>
                    {open && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="absolute right-0 mt-2 py-2 w-48 bg-white rounded-xl shadow-xl border border-slate-100"
                      >
                        <Link
                          to="/profile"
                          className="block px-4 py-2 text-slate-700 hover:bg-slate-50"
                          onClick={() => setOpen(false)}
                        >
                          Profile
                        </Link>
                        <button onClick={handleLogout} className="w-full text-left px-4 py-2 text-red-600 hover:bg-red-50">
                          Logout
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-3">
                <Link to="/login" className="text-slate-600 hover:text-indigo-600 font-medium">
                  Login
                </Link>
                <Link to="/register" className="btn-primary">
                  Get Started
                </Link>
              </div>
            )}
          </div>

          <button
            className="md:hidden p-2"
            onClick={() => setMobile(!mobile)}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {mobile ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

        {mobile && (
          <div className="md:hidden py-4 border-t border-slate-200">
            <Link to="/projects" className="block py-2 text-slate-600" onClick={() => setMobile(false)}>Projects</Link>
            {user ? (
              <>
                <Link
                  to={user.role === 'client' ? '/dashboard/client' : '/dashboard/freelancer'}
                  className="block py-2 text-slate-600"
                  onClick={() => setMobile(false)}
                >
                  Dashboard
                </Link>
                <Link to="/profile" className="block py-2 text-slate-600" onClick={() => setMobile(false)}>Profile</Link>
                <button onClick={handleLogout} className="block py-2 text-red-600">Logout</button>
              </>
            ) : (
              <>
                <Link to="/login" className="block py-2 text-slate-600" onClick={() => setMobile(false)}>Login</Link>
                <Link to="/register" className="block py-2" onClick={() => setMobile(false)}>Get Started</Link>
              </>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}
