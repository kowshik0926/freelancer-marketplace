import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import API from '../api/axios';
import Spinner from '../components/Spinner';
import { useAuth } from '../context/AuthContext';

export default function Profile() {
  const { id } = useParams();
  const { user: authUser, updateUser } = useAuth();
  const isOwn = !id || id === authUser?.id;
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [edit, setEdit] = useState(false);
  const [form, setForm] = useState({ name: '', bio: '', skills: '', experience: '' });
  const [image, setImage] = useState(null);

  const fetchProfile = async () => {
    try {
      const endpoint = id ? `/profile/${id}` : '/auth/me';
      const { data } = await API.get(endpoint);
      setProfile(data.user || data);
      if (isOwn && data.user) {
        setForm({
          name: data.user.name || '',
          bio: data.user.bio || '',
          skills: Array.isArray(data.user.skills) ? data.user.skills.join(', ') : '',
          experience: data.user.experience || '',
        });
      }
    } catch (err) {
      toast.error('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (authUser || id) fetchProfile();
    else setLoading(false);
  }, [id, authUser?.id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('name', form.name);
      fd.append('bio', form.bio);
      fd.append('experience', form.experience);
      fd.append('skills', form.skills.split(',').map((s) => s.trim()).filter(Boolean).join(','));
      if (image) fd.append('profileImage', image);

      const { data } = await API.put('/profile/update', fd);
      setProfile(data.user);
      if (isOwn) updateUser(data.user);
      setEdit(false);
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-24 flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  const u = profile || authUser;
  if (!u) {
    return (
      <div className="min-h-screen pt-24 text-center">
        <p className="text-slate-500">Profile not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-16 px-4">
      <div className="max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card p-8"
        >
          <div className="flex flex-col md:flex-row items-center gap-6 mb-8">
            <div className="relative">
              {u.profileImage ? (
                <img
                  src={u.profileImage.startsWith('/') ? `http://localhost:5000${u.profileImage}` : u.profileImage}
                  alt={u.name}
                  className="w-32 h-32 rounded-full object-cover border-4 border-indigo-100"
                />
              ) : (
                <div className="w-32 h-32 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 flex items-center justify-center text-white text-4xl font-bold">
                  {u.name?.[0]?.toUpperCase()}
                </div>
              )}
              {edit && (
                <label className="absolute bottom-0 right-0 p-2 bg-indigo-600 text-white rounded-full cursor-pointer">
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => setImage(e.target.files?.[0])}
                  />
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                  </svg>
                </label>
              )}
            </div>
            <div className="flex-1 text-center md:text-left">
              {edit ? (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="input-field"
                    placeholder="Name"
                    required
                  />
                  <textarea
                    value={form.bio}
                    onChange={(e) => setForm({ ...form, bio: e.target.value })}
                    className="input-field resize-none"
                    rows={2}
                    placeholder="Bio"
                  />
                  <input
                    type="text"
                    value={form.skills}
                    onChange={(e) => setForm({ ...form, skills: e.target.value })}
                    className="input-field"
                    placeholder="Skills (comma separated)"
                  />
                  <textarea
                    value={form.experience}
                    onChange={(e) => setForm({ ...form, experience: e.target.value })}
                    className="input-field resize-none"
                    rows={3}
                    placeholder="Experience"
                  />
                  <div className="flex gap-2">
                    <button type="submit" disabled={saving} className="btn-primary flex-1">
                      {saving ? 'Saving...' : 'Save'}
                    </button>
                    <button type="button" onClick={() => setEdit(false)} className="btn-secondary flex-1">
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  <h1 className="text-2xl font-bold text-slate-800">{u.name}</h1>
                  <p className="text-slate-500">{u.email}</p>
                  <span className="inline-block mt-2 px-3 py-1 rounded-full bg-indigo-100 text-indigo-600 text-sm font-medium capitalize">
                    {u.role}
                  </span>
                  {u.bio && <p className="mt-3 text-slate-600">{u.bio}</p>}
                  {u.skills?.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-3">
                      {u.skills.map((s) => (
                        <span key={s} className="px-2 py-0.5 bg-slate-100 rounded text-sm">{s}</span>
                      ))}
                    </div>
                  )}
                  {u.experience && <p className="mt-3 text-slate-600">{u.experience}</p>}
                  {isOwn && (
                    <button onClick={() => setEdit(true)} className="mt-4 btn-secondary">
                      Edit Profile
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
