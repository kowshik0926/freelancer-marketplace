import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

export default function Home() {
  return (
    <div className="pt-16 min-h-screen">
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 opacity-95" />
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4xIj48cGF0aCBkPSJNMzYgMzRjMC0yIDItNCAyLTRzLTItMi00LTItNCwyLTQsMnMyLDQgMiw0Ii8+PC9nPjwvZz48L3N2Zz4=')] opacity-30" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-24 md:py-32">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center text-white"
          >
            <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight">
              Find & Hire Top
              <br />
              <span className="text-yellow-300">Freelance Talent</span>
            </h1>
            <p className="text-xl md:text-2xl text-white/90 max-w-2xl mx-auto mb-10">
              Connect with skilled freelancers or find your next project. Secure payments, trusted escrow, and endless opportunities.
            </p>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="flex flex-col sm:flex-row gap-4 justify-center"
            >
              <Link
                to="/register?role=client"
                className="px-8 py-4 rounded-xl font-semibold bg-white text-indigo-600 shadow-xl hover:shadow-2xl hover:scale-105 transition-all"
              >
                Post a Project
              </Link>
              <Link
                to="/register?role=freelancer"
                className="px-8 py-4 rounded-xl font-semibold border-2 border-white text-white hover:bg-white hover:text-indigo-600 transition-all"
              >
                Find Work
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>

      <section className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold text-slate-800 mb-4">How It Works</h2>
            <p className="text-slate-600 max-w-2xl mx-auto">Simple, secure, and built for success</p>
          </motion.div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                title: 'Post or Browse',
                desc: 'Clients post projects with budget. Freelancers browse and find the perfect fit.',
                icon: '📋',
              },
              {
                title: 'Place & Accept Bids',
                desc: 'Freelancers submit proposals. Clients review and accept the best bid.',
                icon: '🤝',
              },
              {
                title: 'Secure Escrow',
                desc: 'Fund escrow when accepted. Release payment when work is complete.',
                icon: '🔒',
              },
            ].map((item, i) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="card p-8 text-center"
              >
                <div className="text-5xl mb-4">{item.icon}</div>
                <h3 className="text-xl font-bold text-slate-800 mb-2">{item.title}</h3>
                <p className="text-slate-600">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl md:text-4xl font-bold text-slate-800 mb-4">Ready to Get Started?</h2>
            <p className="text-slate-600 mb-8">Join thousands of clients and freelancers</p>
            <Link to="/register" className="btn-primary inline-block">
              Create Free Account
            </Link>
          </motion.div>
        </div>
      </section>

      <footer className="py-8 bg-slate-800 text-white text-center">
        <p className="text-slate-400">© {new Date().getFullYear()} Freelancer Marketplace. All rights reserved.</p>
      </footer>
    </div>
  );
}
