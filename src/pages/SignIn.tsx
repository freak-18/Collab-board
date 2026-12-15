import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/contexts/LocalAuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Mail, Lock } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { motion } from 'framer-motion';
import ParticleBackground from '@/components/ParticleBackground';
import CubeLogo from '@/components/CubeLogo';

type Step = 'login' | 'otp-email' | 'otp-verify';

export default function SignIn() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  // OTP flow
  const [step, setStep] = useState<Step>('login');
  const [otpEmail, setOtpEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [shownOtp, setShownOtp] = useState('');
  const [otpLoading, setOtpLoading] = useState(false);

  const { signIn, sendEmailOtp, verifyGoogleOtp } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  // ── Email + password sign in ──────────────────────────────
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await signIn(email, password);
      navigate('/');
    } catch (error: any) {
      toast({ title: 'Sign in failed', description: error.message, variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  // ── Send OTP to entered email ─────────────────────────────
  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpEmail.trim()) return;
    setOtpLoading(true);
    try {
      const returnedOtp = await sendEmailOtp(otpEmail.trim());
      setShownOtp(returnedOtp);
      setOtp(returnedOtp); // auto-fill the input
      setStep('otp-verify');
    } catch (error: any) {
      toast({ title: 'Failed to generate OTP', description: error.message, variant: 'destructive' });
    } finally {
      setOtpLoading(false);
    }
  };

  // ── Verify OTP ────────────────────────────────────────────
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setOtpLoading(true);
    try {
      await verifyGoogleOtp(otpEmail, otp);
      navigate('/');
    } catch (error: any) {
      toast({ title: 'Invalid OTP', description: error.message, variant: 'destructive' });
    } finally {
      setOtpLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 overflow-hidden relative">
      <ParticleBackground preset="floating" />

      <div className="pointer-events-none fixed inset-0 z-[1] overflow-hidden">
        <motion.div animate={{ x: [0, 30, 0], y: [0, -20, 0], scale: [1, 1.1, 1] }} transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -top-40 -left-40 w-[60vw] h-[60vw] rounded-full bg-cyan-500/8 blur-[120px]" />
        <motion.div animate={{ x: [0, -30, 0], y: [0, 20, 0], scale: [1, 1.15, 1] }} transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -bottom-40 -right-40 w-[60vw] h-[60vw] rounded-full bg-violet-500/8 blur-[120px]" />
      </div>

      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
        className="w-full max-w-md relative z-[2]">

        <div className="text-center mb-8">
          <div className="flex justify-center mb-4" style={{ overflow: 'visible' }}>
            <CubeLogo size={52} />
          </div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Welcome Back</h1>
          <p className="text-muted-foreground">Sign in to Collab Board</p>
        </div>

        <div className="bg-card border border-border rounded-xl p-6 space-y-4">

          {/* ── STEP: Email + Password ── */}
          {step === 'login' && (
            <>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">Email</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                      className="pl-10" placeholder="you@example.com" required />
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-foreground mb-2 block">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                      className="pl-10" placeholder="••••••••" required />
                  </div>
                </div>
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? 'Signing in...' : 'Sign In'}
                </Button>
              </form>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-border" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-card px-2 text-muted-foreground">Or sign in with OTP</span>
                </div>
              </div>

              {/* OTP sign-in button */}
              <Button
                variant="outline"
                className="w-full gap-2"
                onClick={() => setStep('otp-email')}
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
                Continue with Google
              </Button>

              <div className="text-center text-sm">
                <span className="text-muted-foreground">Don't have an account? </span>
                <Link to="/signup" className="text-primary hover:underline font-medium">Sign up</Link>
              </div>
            </>
          )}

          {/* ── STEP: Enter email for OTP ── */}
          {step === 'otp-email' && (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div className="flex items-center gap-3 pb-1">
                <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
                <div>
                  <p className="text-sm font-semibold text-foreground">Sign in with Google</p>
                  <p className="text-xs text-muted-foreground">Enter your Google email address</p>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">Google Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    type="email"
                    value={otpEmail}
                    onChange={(e) => setOtpEmail(e.target.value)}
                    className="pl-10"
                    placeholder="you@gmail.com"
                    required
                    autoFocus
                  />
                </div>
              </div>
              <Button type="submit" className="w-full" disabled={otpLoading}>
                {otpLoading
                  ? <><span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" />Sending...</>
                  : 'Continue'}
              </Button>
              <button type="button" onClick={() => setStep('login')}
                className="w-full text-xs text-muted-foreground hover:text-foreground transition-colors">
                ← Back to sign in
              </button>
            </form>
          )}

          {/* ── STEP: Enter OTP code ── */}
          {step === 'otp-verify' && (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div className="text-center pb-2">
                <p className="text-sm font-semibold text-foreground">Your OTP Code</p>
                <p className="text-xs text-muted-foreground mt-1">
                  For <span className="text-foreground font-medium">{otpEmail}</span>
                </p>
              </div>

              {/* OTP displayed on screen */}
              {shownOtp && (
                <div className="rounded-xl border border-primary/40 bg-primary/5 p-4 text-center">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-widest mb-2">Your OTP Code</p>
                  <p className="text-4xl font-bold tracking-[0.5em] text-primary">{shownOtp}</p>
                  <p className="text-[10px] text-muted-foreground mt-2">Expires in 5 minutes</p>
                </div>
              )}

              {/* Prototype notice */}
              <div className="flex items-start gap-2 p-3 rounded-lg bg-amber-500/8 border border-amber-500/20">
                <span className="text-amber-400 text-sm shrink-0">⚠️</span>
                <p className="text-[11px] text-amber-400/80 leading-relaxed">
                  <span className="font-semibold">Prototype mode:</span> Since this is a prototype, email delivery is not configured. Your OTP is shown directly above — copy and paste it below.
                </p>
              </div>

              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">Enter Code</label>
                <Input
                  type="text"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="000000"
                  maxLength={6}
                  required
                  autoFocus
                  className="text-center text-2xl font-bold tracking-[0.4em] h-14"
                />
              </div>

              <Button type="submit" className="w-full" disabled={otpLoading || otp.length < 6}>
                {otpLoading
                  ? <><span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" />Verifying...</>
                  : 'Verify & Sign In'}
              </Button>

              <div className="flex items-center justify-between text-xs">
                <button type="button" onClick={() => { setStep('otp-email'); setOtp(''); setShownOtp(''); }}
                  className="text-muted-foreground hover:text-foreground transition-colors">
                  ← Change email
                </button>
                <button type="button" onClick={handleSendOtp}
                  className="text-primary hover:underline">
                  Resend OTP
                </button>
              </div>
            </form>
          )}

        </div>
      </motion.div>
    </div>
  );
}
