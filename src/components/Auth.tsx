import React from 'react';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  GithubAuthProvider,
  signInWithPopup,
  sendPasswordResetEmail
} from 'firebase/auth';
import { 
  Mail, 
  Lock, 
  Sparkles, 
  CheckCircle2, 
  AlertCircle, 
  Loader2, 
  Eye, 
  EyeOff, 
  Send, 
  TrendingUp, 
  MessageSquare, 
  Cloud, 
  ArrowUpRight, 
  Globe, 
  Activity,
  Layers,
  Sparkle
} from 'lucide-react';
import { auth } from '../firebase';
import { motion, AnimatePresence } from 'motion/react';

interface AuthProps {
  onAuthSuccess: (email: string) => void;
}

export default function Auth({ onAuthSuccess }: AuthProps) {
  const [isSignUp, setIsSignUp] = React.useState(false);
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [showPassword, setShowPassword] = React.useState(false);
  const [rememberMe, setRememberMe] = React.useState(false);
  
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState('');
  const [successMsg, setSuccessMsg] = React.useState('');

  // Mouse Parallax Effect State
  const [mousePos, setMousePos] = React.useState({ x: 0, y: 0 });

  React.useEffect(() => {
    // Load persisted email if "Remember Me" was checked previously
    const savedEmail = localStorage.getItem('maileo_remembered_email');
    if (savedEmail) {
      setEmail(savedEmail);
      setRememberMe(true);
    }
  }, []);

  const handleMouseMove = (e: React.MouseEvent) => {
    const { clientX, clientY } = e;
    // Calculate displacement from center of screen
    const x = (clientX - window.innerWidth / 2) / 40;
    const y = (clientY - window.innerHeight / 2) / 40;
    setMousePos({ x, y });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please fill in all inputs.');
      return;
    }
    if (password.length < 6) {
      setError('Password must contain at least 6 characters.');
      return;
    }

    setLoading(true);
    setError('');
    setSuccessMsg('');

    try {
      if (isSignUp) {
        // Sign Up Flow
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        setSuccessMsg('Account registered successfully! Syncing configurations...');
        
        if (rememberMe) {
          localStorage.setItem('maileo_remembered_email', email);
        } else {
          localStorage.removeItem('maileo_remembered_email');
        }

        setTimeout(() => {
          if (userCredential.user.email) {
            onAuthSuccess(userCredential.user.email);
          }
        }, 1500);
      } else {
        // Log In Flow
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        
        if (rememberMe) {
          localStorage.setItem('maileo_remembered_email', email);
        } else {
          localStorage.removeItem('maileo_remembered_email');
        }

        if (userCredential.user.email) {
          onAuthSuccess(userCredential.user.email);
        }
      }
    } catch (err: any) {
      console.error('Authentication Error:', err);
      if (err.code === 'auth/email-already-in-use') {
        setError('This email is already registered. Switch to Login.');
      } else if (err.code === 'auth/wrong-password' || err.code === 'auth/user-not-found' || err.code === 'auth/invalid-credential') {
        setError('Invalid credentials. Double check spelling.');
      } else if (err.code === 'auth/operation-not-allowed') {
        setError('Email/Password authentication is disabled. Enable it in your Firebase Console.');
      } else {
        setError(err.message || 'Authentication failed.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!email) {
      setError('Please enter your email address in the field above to reset your password.');
      return;
    }
    setLoading(true);
    setError('');
    setSuccessMsg('');
    try {
      await sendPasswordResetEmail(auth, email);
      setSuccessMsg('Password reset link successfully sent to your email inbox.');
    } catch (err: any) {
      console.error('Forgot password error:', err);
      setError(err.message || 'Failed to send recovery email.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError('');
    setSuccessMsg('');
    try {
      const provider = new GoogleAuthProvider();
      const userCredential = await signInWithPopup(auth, provider);
      if (userCredential.user.email) {
        setSuccessMsg('Google sign-in successful! Connecting console...');
        setTimeout(() => {
          if (userCredential.user.email) {
            onAuthSuccess(userCredential.user.email);
          }
        }, 800);
      }
    } catch (err: any) {
      console.error('Google Sign In Error:', err);
      if (err.code === 'auth/operation-not-allowed') {
        setError('Google Sign-In is not enabled. Go to Firebase Console -> Authentication -> Sign-in method, and enable Google login.');
      } else {
        setError(err.message || 'Google Sign-In failed.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGithubSignIn = async () => {
    setLoading(true);
    setError('');
    setSuccessMsg('');
    try {
      const provider = new GithubAuthProvider();
      const userCredential = await signInWithPopup(auth, provider);
      if (userCredential.user.email) {
        setSuccessMsg('GitHub sign-in successful! Syncing portal data...');
        setTimeout(() => {
          if (userCredential.user.email) {
            onAuthSuccess(userCredential.user.email);
          }
        }, 800);
      }
    } catch (err: any) {
      console.error('GitHub Sign In Error:', err);
      if (err.code === 'auth/operation-not-allowed') {
        setError('GitHub Sign-In is not enabled. Please enable it in Firebase Console -> Authentication -> Sign-in providers.');
      } else {
        setError(err.message || 'GitHub Sign-In failed.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div 
      className="min-h-screen w-full bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 flex overflow-hidden relative" 
      id="auth-page-container"
      onMouseMove={handleMouseMove}
    >
      {/* Aurora mesh gradients */}
      <div className="absolute top-[-30%] left-[-20%] w-[80%] h-[70%] bg-blue-500/10 rounded-full blur-[160px] pointer-events-none" />
      <div className="absolute bottom-[-30%] right-[-20%] w-[80%] h-[70%] bg-purple-500/10 rounded-full blur-[160px] pointer-events-none" />
      <div className="absolute top-[40%] right-[30%] w-[40%] h-[40%] bg-cyan-500/5 rounded-full blur-[120px] pointer-events-none" />

      {/* Tiny glowing background particles */}
      <div className="absolute inset-0 pointer-events-none opacity-45 overflow-hidden z-0">
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 rounded-full bg-white/40"
            style={{
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
            }}
            animate={{
              y: [0, -30, 0],
              opacity: [0.1, 0.8, 0.1],
              scale: [0.8, 1.2, 0.8],
            }}
            transition={{
              duration: 5 + Math.random() * 10,
              repeat: Infinity,
              ease: "easeInOut",
              delay: Math.random() * 5,
            }}
          />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 w-full max-w-[1920px] mx-auto z-10">
        
        {/* LEFT SIDE: Immersive 3D Animated Illustration Field */}
        <div className="hidden lg:flex lg:col-span-6 xl:col-span-7 flex-col justify-between p-12 xl:p-16 relative overflow-hidden">
          
          {/* Subtle line connectors / grid simulation */}
          <div className="absolute inset-0 pointer-events-none opacity-[0.03] bg-[linear-gradient(to_right,#808080_1px,transparent_1px),linear-gradient(to_bottom,#808080_1px,transparent_1px)] bg-[size:32px_32px]" />

          {/* Top Logo branding */}
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="flex items-center gap-3 z-10 self-start"
          >
            <div className="bg-gradient-to-tr from-blue-500 via-indigo-500 to-purple-500 p-2.5 rounded-2xl shadow-xl shadow-indigo-500/20 flex items-center justify-center border border-white/10">
              <Mail className="h-6 w-6 text-white" />
            </div>
            <div>
              <span className="font-display font-extrabold text-2xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-100 to-slate-400">Maileo</span>
              <span className="ml-1 px-1.5 py-0.5 text-[9px] font-mono tracking-wider font-semibold uppercase bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 rounded-md">V2.4</span>
            </div>
          </motion.div>

          {/* 3D Scene Arena */}
          <div className="flex-1 flex items-center justify-center relative my-12 min-h-[400px]">
            
            {/* Parallax Container */}
            <motion.div 
              className="relative w-[450px] h-[450px] flex items-center justify-center"
              animate={{
                x: mousePos.x,
                y: mousePos.y,
              }}
              transition={{ type: "smooth", stiffness: 80, damping: 25 }}
            >
              
              {/* Neon glowing ring 1 */}
              <motion.div 
                className="absolute w-[360px] h-[360px] rounded-full border border-dashed border-indigo-500/20"
                animate={{ rotate: 360 }}
                transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
              />

              {/* Neon glowing ring 2 */}
              <motion.div 
                className="absolute w-[280px] h-[280px] rounded-full border border-blue-500/20"
                animate={{ rotate: -360 }}
                transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
              />

              {/* Soft light reflection spot */}
              <div className="absolute w-[180px] h-[180px] rounded-full bg-gradient-to-tr from-cyan-500/10 to-indigo-500/5 blur-[40px] pointer-events-none" />

              {/* Connected Network Nodes SVGs */}
              <svg className="absolute inset-0 w-full h-full pointer-events-none opacity-40" viewBox="0 0 450 450">
                {/* Simulated connecting laser rays */}
                <motion.line 
                  x1="120" y1="130" x2="225" y2="225" 
                  stroke="url(#ray-grad)" strokeWidth="1.5" 
                  strokeDasharray="6,4"
                />
                <motion.line 
                  x1="320" y1="140" x2="225" y2="225" 
                  stroke="url(#ray-grad)" strokeWidth="1.5" 
                />
                <motion.line 
                  x1="140" y1="310" x2="225" y2="225" 
                  stroke="url(#ray-grad-purple)" strokeWidth="1" 
                />
                <motion.line 
                  x1="310" y1="320" x2="225" y2="225" 
                  stroke="url(#ray-grad-purple)" strokeWidth="1.5" 
                  strokeDasharray="4,2"
                />
                <defs>
                  <linearGradient id="ray-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.8"/>
                    <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.1"/>
                  </linearGradient>
                  <linearGradient id="ray-grad-purple" x1="100%" y1="100%" x2="0%" y2="0%">
                    <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.8"/>
                    <stop offset="100%" stopColor="#ec4899" stopOpacity="0.1"/>
                  </linearGradient>
                </defs>
              </svg>

              {/* Central slowly rotating 3D Holographic Email Icon */}
              <motion.div 
                className="absolute z-30 p-8 bg-gradient-to-tr from-slate-900 to-indigo-950 border border-indigo-500/40 rounded-[32px] shadow-2xl shadow-indigo-500/30 flex items-center justify-center text-indigo-400 backdrop-blur-xl"
                animate={{
                  y: [0, -12, 0],
                  rotateY: [0, 15, 0, -15, 0],
                  rotateX: [0, -10, 0, 10, 0]
                }}
                transition={{
                  duration: 6,
                  repeat: Infinity,
                  ease: "easeInOut"
                }}
                style={{ transformStyle: "preserve-3d", perspective: 1000 }}
              >
                <div className="absolute inset-0 bg-indigo-500/10 rounded-[32px] blur-md pointer-events-none" />
                <Mail className="h-16 w-16 text-cyan-400 drop-shadow-[0_0_15px_rgba(6,182,212,0.6)]" style={{ transform: "translateZ(30px)" }} />
              </motion.div>

              {/* Floating Node 1: Connected Cloud */}
              <motion.div 
                className="absolute top-12 left-16 z-20 p-3.5 bg-slate-900/80 backdrop-blur-md border border-white/10 rounded-2xl flex items-center gap-2.5 shadow-lg text-xs"
                animate={{
                  y: [0, -15, 0],
                  x: [0, 8, 0]
                }}
                transition={{
                  duration: 5,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: 0.5
                }}
              >
                <Cloud className="h-4.5 w-4.5 text-blue-400" />
                <span className="font-mono text-[10px] text-slate-300">AWS / Cloud Run Active</span>
              </motion.div>

              {/* Floating Node 2: Paper Airplane flying in smooth curved paths */}
              <motion.div 
                className="absolute top-16 right-16 z-20 p-3 bg-cyan-950/60 backdrop-blur-md border border-cyan-500/30 rounded-full flex items-center justify-center shadow-md shadow-cyan-500/10"
                animate={{
                  y: [0, -25, 0],
                  x: [0, -15, 0],
                  rotate: [0, 10, -5, 0]
                }}
                transition={{
                  duration: 7,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: 1.2
                }}
              >
                <Send className="h-5 w-5 text-cyan-400 rotate-45" />
              </motion.div>

              {/* Floating Node 3: Chatbot Bubble */}
              <motion.div 
                className="absolute bottom-16 left-12 z-20 p-3.5 bg-slate-900/90 backdrop-blur-md border border-purple-500/30 rounded-2xl flex items-center gap-2.5 shadow-xl text-xs"
                animate={{
                  y: [0, 14, 0],
                  x: [0, -10, 0]
                }}
                transition={{
                  duration: 6.5,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: 0.8
                }}
              >
                <div className="relative">
                  <MessageSquare className="h-5 w-5 text-purple-400" />
                  <span className="absolute top-0 right-0 h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
                  <span className="absolute top-0 right-0 h-2 w-2 rounded-full bg-emerald-400" />
                </div>
                <div>
                  <p className="font-bold text-white text-[10px] leading-tight">AI Co-Pilot</p>
                  <p className="text-[9px] text-purple-300 leading-none">Drafting layout...</p>
                </div>
              </motion.div>

              {/* Floating Node 4: 3D-like Dashboard Chart & Analytics */}
              <motion.div 
                className="absolute bottom-10 right-8 z-20 p-4 bg-gradient-to-br from-slate-900 to-slate-950 border border-white/10 rounded-2xl shadow-2xl w-[190px]"
                animate={{
                  y: [0, -18, 0],
                  x: [0, 10, 0]
                }}
                transition={{
                  duration: 5.8,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: 2.1
                }}
              >
                <div className="flex justify-between items-center mb-2">
                  <span className="text-[9px] font-mono tracking-wider text-slate-400">CONVERSION STATS</span>
                  <TrendingUp className="h-3.5 w-3.5 text-emerald-400" />
                </div>
                <div className="text-lg font-bold text-white tracking-tight flex items-baseline gap-1">
                  <span>96.4%</span>
                  <span className="text-[10px] font-medium text-emerald-400 shrink-0 font-mono">+12.4%</span>
                </div>
                <div className="mt-2.5 flex items-end gap-1.5 h-12 pt-2">
                  <div className="flex-1 bg-indigo-500/20 rounded-t-sm h-[30%] relative">
                    <div className="absolute bottom-0 inset-x-0 bg-blue-500 rounded-t-sm h-[80%] animate-pulse" />
                  </div>
                  <div className="flex-1 bg-indigo-500/20 rounded-t-sm h-[60%] relative">
                    <div className="absolute bottom-0 inset-x-0 bg-indigo-500 rounded-t-sm h-[75%]" />
                  </div>
                  <div className="flex-1 bg-indigo-500/20 rounded-t-sm h-[40%] relative">
                    <div className="absolute bottom-0 inset-x-0 bg-purple-500 rounded-t-sm h-[90%] animate-pulse" />
                  </div>
                  <div className="flex-1 bg-indigo-500/20 rounded-t-sm h-[90%] relative">
                    <div className="absolute bottom-0 inset-x-0 bg-pink-500 rounded-t-sm h-[95%]" />
                  </div>
                </div>
              </motion.div>

              {/* Small floating holographic details */}
              <motion.div 
                className="absolute top-1/4 right-1/3 text-pink-400/80"
                animate={{ scale: [0.7, 1.2, 0.7], opacity: [0.4, 1, 0.4] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              >
                <Sparkle className="h-5 w-5 animate-spin" style={{ animationDuration: '8s' }} />
              </motion.div>

            </motion.div>
          </div>

          {/* Bottom Trust stats / credits */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4, duration: 0.6 }}
            className="flex items-center justify-between border-t border-white/5 pt-8 z-10"
          >
            <div className="flex items-center gap-2">
              <Activity className="h-4.5 w-4.5 text-indigo-400" />
              <span className="text-xs font-mono text-slate-400">99.98% Deliverability Core API</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
              <span className="text-[11px] font-mono tracking-wide text-emerald-400">SECURE CONSOLE</span>
            </div>
          </motion.div>

        </div>

        {/* RIGHT SIDE: Elegant Glassmorphism Login / Signup Card */}
        <div className="col-span-12 lg:col-span-6 xl:col-span-5 flex items-center justify-center p-6 sm:p-12 xl:p-16 bg-slate-950/20 relative overflow-hidden">
          
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="w-full max-w-md bg-white/[0.03] backdrop-blur-3xl border border-white/10 rounded-3xl p-8 xl:p-10 shadow-2xl relative flex flex-col"
            id="auth-card"
          >
            {/* Soft decorative glow behind the card */}
            <div className="absolute -top-12 -left-12 w-48 h-48 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-12 -right-12 w-48 h-48 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

            {/* Top Branding (Mobile only display / supporting desktop headings) */}
            <div className="text-center mb-8 flex flex-col items-center">
              <div className="lg:hidden bg-gradient-to-tr from-blue-500 to-purple-500 p-3 rounded-2xl shadow-xl shadow-indigo-500/20 inline-flex items-center justify-center mb-4">
                <Mail className="h-6 w-6 text-white" />
              </div>
              <h2 className="text-3xl font-display font-bold tracking-tight text-white mb-2 leading-none">
                {isSignUp ? 'Create Admin Account' : 'Authenticate Console'}
              </h2>
              <p className="text-slate-400 text-sm mt-1">
                {isSignUp ? 'Start deploying your hyper-personalized AI templates' : 'Welcome back! Enter your developer clearance to start'}
              </p>
            </div>

            {/* Feedback States */}
            <AnimatePresence mode="wait">
              {error && (
                <motion.div 
                  initial={{ opacity: 0, height: 0, y: -10 }}
                  animate={{ opacity: 1, height: 'auto', y: 0 }}
                  exit={{ opacity: 0, height: 0, y: -10 }}
                  className="mb-5 p-3.5 bg-red-500/10 border border-red-500/20 rounded-xl text-xs text-red-400 flex gap-2.5 items-start" 
                  id="auth-error-msg"
                >
                  <AlertCircle className="h-4.5 w-4.5 text-red-400 shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{error}</span>
                </motion.div>
              )}

              {successMsg && (
                <motion.div 
                  initial={{ opacity: 0, height: 0, y: -10 }}
                  animate={{ opacity: 1, height: 'auto', y: 0 }}
                  exit={{ opacity: 0, height: 0, y: -10 }}
                  className="mb-5 p-3.5 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-xs text-emerald-400 flex gap-2.5 items-start" 
                  id="auth-success-msg"
                >
                  <CheckCircle2 className="h-4.5 w-4.5 text-emerald-400 shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{successMsg}</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Email / Password Form */}
            <form onSubmit={handleSubmit} className="flex flex-col gap-5 text-sm" id="auth-form">
              
              {/* Email Address */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold tracking-wider text-slate-300 font-mono uppercase">Developer Email</label>
                <div className="relative group">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-slate-500 group-focus-within:text-cyan-400 transition-colors" />
                  <input 
                    type="email"
                    placeholder="administrator@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 bg-slate-950/80 border border-slate-800/80 rounded-xl focus:outline-hidden focus:border-cyan-400 focus:ring-2 focus:ring-cyan-500/10 text-slate-200 transition-all placeholder:text-slate-600 font-medium"
                    required
                  />
                  <div className="absolute inset-0 rounded-xl bg-cyan-500/5 opacity-0 group-focus-within:opacity-100 pointer-events-none blur-sm transition-opacity" />
                </div>
              </div>

              {/* Password */}
              <div className="flex flex-col gap-1.5">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-bold tracking-wider text-slate-300 font-mono uppercase">Key Password</label>
                  {!isSignUp && (
                    <button 
                      type="button"
                      onClick={handleForgotPassword}
                      className="text-xs text-indigo-400 hover:text-indigo-300 hover:underline transition-colors cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative group">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-slate-500 group-focus-within:text-purple-400 transition-colors" />
                  <input 
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-11 pr-11 py-3 bg-slate-950/80 border border-slate-800/80 rounded-xl focus:outline-hidden focus:border-purple-400 focus:ring-2 focus:ring-purple-500/10 text-slate-200 font-mono transition-all placeholder:text-slate-600 font-medium"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 text-slate-500 hover:text-slate-300 transition-colors cursor-pointer"
                    title={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}
                  </button>
                  <div className="absolute inset-0 rounded-xl bg-purple-500/5 opacity-0 group-focus-within:opacity-100 pointer-events-none blur-sm transition-opacity" />
                </div>
              </div>

              {/* Remember me & checkbox */}
              <div className="flex items-center justify-between py-1">
                <label className="flex items-center gap-2.5 text-xs text-slate-400 select-none cursor-pointer">
                  <input 
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded-sm bg-slate-950 border-slate-800 text-blue-500 focus:ring-blue-500/20"
                  />
                  <span>Keep me authenticated</span>
                </label>
              </div>

              {/* Primary Authentication Submit Button */}
              <button
                type="submit"
                id="auth-submit-btn"
                disabled={loading}
                className="w-full py-3.5 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-700 hover:via-indigo-700 hover:to-purple-700 disabled:opacity-50 text-white font-semibold rounded-xl shadow-xl shadow-indigo-600/20 hover:shadow-indigo-600/30 hover:scale-[1.01] transition-all duration-300 flex items-center justify-center gap-2 mt-2 cursor-pointer border border-white/10"
              >
                {loading ? (
                  <Loader2 className="h-5 w-5 animate-spin text-white" />
                ) : (
                  <>
                    <Sparkles className="h-4.5 w-4.5 text-white" />
                    <span>{isSignUp ? 'Generate Core Account' : 'Authenticate Console'}</span>
                  </>
                )}
              </button>

              {/* OR Divider */}
              <div className="flex items-center my-1.5">
                <div className="flex-1 border-t border-white/5"></div>
                <span className="px-3.5 text-[10px] text-slate-500 font-mono tracking-widest uppercase">Federated Portal Gateway</span>
                <div className="flex-1 border-t border-white/5"></div>
              </div>

              {/* Social Logins */}
              <div className="grid grid-cols-2 gap-3">
                
                {/* Google Sign-in */}
                <button
                  type="button"
                  id="auth-google-btn"
                  disabled={loading}
                  onClick={handleGoogleSignIn}
                  className="py-3 px-4 bg-white/[0.02] hover:bg-white/[0.06] border border-white/10 hover:border-slate-700 text-white font-semibold rounded-xl hover:scale-[1.01] transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <svg className="h-4.5 w-4.5 text-white shrink-0" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="currentColor" />
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="currentColor" />
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.85z" fill="currentColor" />
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.85c.87-2.6 3.3-4.53 6.16-4.53z" fill="currentColor" />
                  </svg>
                  <span className="text-xs text-slate-200">Google</span>
                </button>

                {/* GitHub Sign-in */}
                <button
                  type="button"
                  id="auth-github-btn"
                  disabled={loading}
                  onClick={handleGithubSignIn}
                  className="py-3 px-4 bg-white/[0.02] hover:bg-white/[0.06] border border-white/10 hover:border-slate-700 text-white font-semibold rounded-xl hover:scale-[1.01] transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <svg className="h-4.5 w-4.5 text-white shrink-0" viewBox="0 0 24 24" fill="currentColor">
                    <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.603-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.463-1.11-1.463-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.831.092-.646.35-1.086.636-1.336-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.579.688.481C19.138 20.162 22 16.418 22 12c0-5.523-4.477-10-10-10z" fill="currentColor" />
                  </svg>
                  <span className="text-xs text-slate-200">GitHub</span>
                </button>

              </div>

            </form>

            {/* Toggle Sign Up / Login link */}
            <div className="text-center mt-6 pt-5 border-t border-slate-800/40 text-xs">
              <span className="text-slate-400">
                {isSignUp ? 'Already have an administrator account?' : 'Need to register a new tenant?'}
              </span>
              <button
                id="auth-toggle-btn"
                onClick={() => {
                  setIsSignUp(!isSignUp);
                  setError('');
                  setSuccessMsg('');
                }}
                className="ml-1.5 text-cyan-400 hover:text-cyan-300 font-bold hover:underline transition-colors cursor-pointer"
              >
                {isSignUp ? 'Log In Instead' : 'Sign Up Instead'}
              </button>
            </div>
          </motion.div>

        </div>

      </div>
    </div>
  );
}
