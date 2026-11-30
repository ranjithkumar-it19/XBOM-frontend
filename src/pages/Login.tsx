import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Shield, Lock, Mail, Eye, EyeOff, AlertCircle,
  Box, KeyRound, Link2
} from 'lucide-react';
import { useApp } from '../contexts/AppContext';

export default function Login() {
  const { login } = useApp();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email.trim(), password);
      navigate('/', { replace: true });
    } catch (err: any) {
      setError(err?.message || 'Invalid credentials');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async () => {
    setError('');
    setSubmitting(true);
    try {
      await login('admin@xbom.enterprise', 'admin123');
      navigate('/', { replace: true });
    } catch (err: any) {
      setError(err?.message || 'Demo login failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#EEF1F6] via-[#F5F7FA] to-[#E8ECF2] flex items-center justify-center p-4 sm:p-6">
      {/* Main Split Card */}
      <div
        className="w-full max-w-[920px] bg-white rounded-2xl overflow-hidden grid grid-cols-1 md:grid-cols-[42%_58%] animate-fade-in"
        style={{
          boxShadow: '0 4px 40px rgba(15,26,46,0.08), 0 1px 6px rgba(15,26,46,0.04)',
        }}
      >
        {/* ── Left Panel — Dark Navy Brand & Feature Showcase ── */}
        <div className="bg-[#0F1A2E] text-white p-8 sm:p-10 flex flex-col justify-between relative overflow-hidden">
          {/* Subtle decorative gradient glow */}
          <div
            className="absolute -top-24 -left-24 w-72 h-72 rounded-full opacity-[0.07] pointer-events-none"
            style={{ background: 'radial-gradient(circle, #22d3ee, transparent 70%)' }}
          />

          <div className="relative z-10">
            {/* Brand Header */}
            <div className="mb-6">
              <div className="text-[22px] font-extrabold tracking-tight leading-none text-white">
                X-BOM PLATFORM
              </div>
            </div>

            <p className="text-[13px] text-gray-400 leading-relaxed mb-8 max-w-[300px]">
              Unified cybersecurity workspace for Software &amp; Cryptographic
              Bills of Materials, post-quantum readiness, and risk intelligence.
            </p>

            {/* 3 Feature Cards — matching YAKKAY template style */}
            <div className="space-y-3">
              {[
                {
                  icon: <Box className="w-[18px] h-[18px]" />,
                  iconColor: 'text-blue-400',
                  iconBg: 'bg-blue-500/15',
                  title: 'SBOM & Vulnerability Analysis',
                  desc: 'Discover software components, dependency trees, and prioritized CVE risks.',
                },
                {
                  icon: <KeyRound className="w-[18px] h-[18px]" />,
                  iconColor: 'text-green-400',
                  iconBg: 'bg-green-500/15',
                  title: 'CBOM & PQC Readiness',
                  desc: 'Inventory cryptographic assets, X.509 certificates, and HNDL quantum exposure.',
                },
                {
                  icon: <Link2 className="w-[18px] h-[18px]" />,
                  iconColor: 'text-teal-300',
                  iconBg: 'bg-teal-500/15',
                  title: 'X-BOM Correlation Engine',
                  desc: 'Map software-to-cryptography relationships with verified evidence traces.',
                },
              ].map((f, i) => (
                <div
                  key={i}
                  className="bg-white/[0.04] border border-white/[0.08] rounded-xl p-4 flex items-start gap-3.5 hover:bg-white/[0.07] transition-colors duration-200"
                >
                  <div className={`w-10 h-10 rounded-lg ${f.iconBg} flex items-center justify-center flex-shrink-0`}>
                    <span className={f.iconColor}>{f.icon}</span>
                  </div>
                  <div className="min-w-0">
                    <div className="text-[13px] font-semibold text-white leading-tight">{f.title}</div>
                    <div className="text-[11px] text-gray-500 mt-1 leading-snug">{f.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom trust badge */}
          <div className="relative z-10 mt-8 flex items-center gap-2 text-[11px] text-gray-600">
            <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
            Enterprise-grade security &bull; SOC 2 compliant
          </div>
        </div>

        {/* ── Right Panel — Auth Form ── */}
        <div className="bg-white px-8 sm:px-12 py-10 sm:py-12 flex flex-col justify-center">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-[26px] font-bold text-[#0F1A2E] tracking-tight">
              Welcome back
            </h1>
            <p className="text-sm text-gray-400 mt-1.5">
              Sign in to continue with X-BOM Platform
            </p>
          </div>

          {/* Error Alert */}
          {error && (
            <div className="mb-5 flex items-center gap-2.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg px-4 py-3 animate-fade-in">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email */}
            <div>
              <label className="block text-[11px] font-semibold text-gray-500 uppercase tracking-wider mb-2">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full pl-11 pr-4 py-3 bg-white border border-gray-200 rounded-lg text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0F1A2E]/10 focus:border-[#0F1A2E]/40 transition-all duration-200"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-[11px] font-semibold text-gray-500 uppercase tracking-wider mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-11 pr-11 py-3 bg-white border border-gray-200 rounded-lg text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#0F1A2E]/10 focus:border-[#0F1A2E]/40 transition-all duration-200"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors p-0.5"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-[18px] h-[18px]" /> : <Eye className="w-[18px] h-[18px]" />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-[#0F1A2E] hover:bg-[#1a2744] active:bg-[#0d1526] text-white font-semibold py-3 rounded-lg text-sm transition-all duration-200 disabled:opacity-60 shadow-sm hover:shadow-md mt-1"
            >
              {submitting ? 'Signing in…' : 'Sign In'}
            </button>

            {/* Demo Admin Button */}
            <button
              type="button"
              onClick={handleDemoLogin}
              disabled={submitting}
              className="w-full bg-white hover:bg-gray-50 text-gray-700 font-medium py-3 rounded-lg text-sm border border-gray-200 flex items-center justify-center gap-2.5 transition-all duration-200 disabled:opacity-60 shadow-sm"
            >
              <Shield className="w-4 h-4 text-blue-600" />
              Sign in with Demo Admin
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
