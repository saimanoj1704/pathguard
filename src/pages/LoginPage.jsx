import { useState } from 'react'
import { LogIn, Mail, Lock, UserCircle } from 'lucide-react'

function LoginPage() {
  const [mode, setMode] = useState('login') // 'login' or 'signup'
  const [form, setForm] = useState({ email: '', password: '', name: '' })

  const handleSubmit = (e) => {
    e.preventDefault()
    // TODO: Connect to Supabase Auth in Phase 4
    alert(`${mode === 'login' ? 'Login' : 'Sign up'} coming soon! Supabase Auth will be connected here.`)
  }

  return (
    <div className="min-h-[calc(100vh-56px)] bg-slate-900 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="bg-slate-800 border border-slate-700 rounded-2xl p-8">
          <div className="text-center mb-6">
            <LogIn size={40} className="text-blue-400 mx-auto mb-3" />
            <h1 className="text-2xl font-bold text-white">
              {mode === 'login' ? 'Welcome Back' : 'Join PATHGUARD'}
            </h1>
            <p className="text-slate-400 text-sm mt-1">
              {mode === 'login' ? 'Sign in to report and vote on incidents' : 'Create your free account'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1.5">Full Name</label>
                <div className="relative">
                  <UserCircle size={18} className="absolute left-3 top-3.5 text-slate-500" />
                  <input
                    type="text"
                    placeholder="Your name"
                    value={form.name}
                    onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                    className="w-full bg-slate-900 border border-slate-600 text-white rounded-xl pl-10 pr-4 py-3 focus:outline-none focus:border-blue-500 placeholder-slate-500"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Email</label>
              <div className="relative">
                <Mail size={18} className="absolute left-3 top-3.5 text-slate-500" />
                <input
                  type="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                  className="w-full bg-slate-900 border border-slate-600 text-white rounded-xl pl-10 pr-4 py-3 focus:outline-none focus:border-blue-500 placeholder-slate-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Password</label>
              <div className="relative">
                <Lock size={18} className="absolute left-3 top-3.5 text-slate-500" />
                <input
                  type="password"
                  placeholder="••••••••"
                  value={form.password}
                  onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                  className="w-full bg-slate-900 border border-slate-600 text-white rounded-xl pl-10 pr-4 py-3 focus:outline-none focus:border-blue-500 placeholder-slate-500"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-500 text-white py-3 rounded-xl font-semibold transition-all mt-2"
            >
              {mode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          <div className="mt-4 text-center">
            <button
              onClick={() => setMode(m => m === 'login' ? 'signup' : 'login')}
              className="text-blue-400 hover:text-blue-300 text-sm transition-colors"
            >
              {mode === 'login' ? "Don't have an account? Sign up" : 'Already have an account? Sign in'}
            </button>
          </div>

          <div className="mt-4 p-3 bg-slate-900 rounded-xl border border-slate-700 text-xs text-slate-400">
            <strong className="text-slate-300">Note:</strong> Signing up gives you a <strong className="text-blue-400">Commuter</strong> role.
            Traffic authority accounts are assigned separately.
          </div>
        </div>
      </div>
    </div>
  )
}

export default LoginPage
