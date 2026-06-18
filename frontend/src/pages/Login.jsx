import React, { useState } from 'react';

export default function Login({ onLoginSuccess }) {
  const [email, setEmail] = useState('alex@fintwin.com');
  const [password, setPassword] = useState('password123');
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch('http://localhost:8000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.detail || 'Login failed. Please check credentials.');
      }

      const data = await response.json();
      localStorage.setItem('token', data.access_token);
      localStorage.setItem('user', JSON.stringify(data.user));
      onLoginSuccess(data.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-surface-container-low min-h-screen flex items-center justify-center p-md md:p-xl font-body-md text-on-surface">
      <main className="w-full max-w-5xl grid grid-cols-1 md:grid-cols-2 bg-surface-container-lowest rounded-xl overflow-hidden shadow-sm border border-outline-variant">
        {/* Left Side: Brand Visual & Value Prop */}
        <section className="hidden md:flex flex-col justify-between p-xl relative overflow-hidden bg-primary-container text-white">
          <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:16px_16px]"></div>
          <div className="relative z-10">
            <div className="flex items-center gap-xs mb-xl">
              <div className="w-10 h-10 bg-secondary flex items-center justify-center rounded-lg shadow-lg">
                <span className="material-symbols-outlined text-white" style={{ fontVariationSettings: "'FILL' 1" }}>account_balance</span>
              </div>
              <span className="font-headline-md text-headline-md font-bold tracking-tight">FinTwin</span>
            </div>
            <h1 className="font-display-lg text-display-lg mt-xl leading-tight text-left">
              Your financial twin, <br />
              <span className="text-secondary-fixed">always in sync.</span>
            </h1>
            <p className="font-body-lg text-body-lg text-on-primary-container mt-md max-w-xs text-left">
              Predictive intelligence meets rigorous accuracy for the data-driven wealth builder.
            </p>
          </div>
          <div className="relative z-10 glass-panel p-md rounded-lg mt-auto border-white/10">
            <div className="flex items-center gap-sm">
              <div className="flex -space-x-2">
                <div className="w-8 h-8 rounded-full border-2 border-primary-container bg-cover bg-center" style={{ backgroundImage: "url('https://lh3.googleusercontent.com/aida-public/AB6AXuDKHc77RYXF_0IYDfa4ZtNrC4Cudjb6ADh_CDZ7enOJ3NtmThprzVxi0g9u6fW7HZysqAyFB0qhQccHdURj7zA-86usaE6K9fSM2eyvUzq3kdxolkZJWMNApiWHtRJUzS_FhWb9RSUaX3zid6LiJWKFAWd9-Hvqm2rjuM8QWFnDQshVykjG5rGnnW5AygWBqa_6U58SLqiTtkAbyUitd66JBLoamco6qQ5nuTurjZAAwmpJZNgy91szE8h3hkHiiGZ-hEIO9Lv3ytA')" }}></div>
                <div className="w-8 h-8 rounded-full border-2 border-primary-container bg-cover bg-center" style={{ backgroundImage: "url('https://lh3.googleusercontent.com/aida-public/AB6AXuBtTOSZANOznAbkEqgKMpUB9sJYrEjJHOPPmHnet_PNzm5oxG1DRFHoh3YrWGoaqC9SzepR8oGRp5WJjO9k86XKne-VbNT2oRP3K2_NbMZn9WVoWAY_zF51FXKNJoBfchR3tFMy-QbN7VOrOstYdvSMHx5RV9Cdb9-Bowl5F5nXJEpd0RN-wevE2OdjTkAG3gFeBQAR-t_dSheV4TlPt84RM0S7TKdYEjR19wGo0dfRVGpc81XsqVIuTs3ziapG0G90t1CyyvqAbSw')" }}></div>
              </div>
              <span className="font-label-md text-label-md text-on-primary-container">Trusted by 5,000+ analysts</span>
            </div>
          </div>
        </section>

        {/* Right Side: Authentication Form */}
        <section className="p-xl flex flex-col justify-center relative">
          <div className="max-w-sm mx-auto w-full">
            {/* Mobile Logo */}
            <div className="md:hidden flex items-center justify-center gap-xs mb-xl">
              <span className="material-symbols-outlined text-secondary text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>account_balance</span>
              <span className="font-headline-md text-headline-md font-bold text-primary">FinTwin</span>
            </div>
            
            <header className="mb-xl text-center md:text-left">
              <h2 className="font-headline-lg text-headline-lg text-primary mb-xs">Welcome back</h2>
              <p className="font-body-md text-body-md text-on-surface-variant">Enter your credentials to access your financial core.</p>
            </header>

            {error && (
              <div className="mb-md p-md bg-error-container text-on-error-container rounded-lg font-body-sm text-sm text-left border border-error/20">
                {error}
              </div>
            )}

            {/* Social Login */}
            <div className="grid grid-cols-2 gap-md mb-xl">
              <button 
                type="button"
                onClick={() => { setEmail('alex@fintwin.com'); setPassword('password123'); }}
                className="flex items-center justify-center gap-xs py-sm border border-outline-variant rounded-lg font-label-md text-label-md hover:bg-surface-container-low transition-colors duration-200"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"></path>
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"></path>
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"></path>
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"></path>
                </svg>
                Google
              </button>
              <button 
                type="button"
                onClick={() => { setEmail('alex@fintwin.com'); setPassword('password123'); }}
                className="flex items-center justify-center gap-xs py-sm border border-outline-variant rounded-lg font-label-md text-label-md hover:bg-surface-container-low transition-colors duration-200"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.06.74.75 0 1.92-.85 3.47-.7 1.81.07 3.21.73 3.96 1.84-3.56 2.14-3 6.78.59 8.19-.71 1.83-1.93 3.73-3.08 4.9zM12.03 7.25c-.02-2.23 1.83-4.07 4.01-4.25.26 2.41-2.18 4.41-4.01 4.25z" fill="currentColor"></path>
                </svg>
                Apple
              </button>
            </div>

            <div className="relative flex items-center justify-center mb-xl">
              <div className="w-full border-t border-outline-variant"></div>
              <span className="absolute bg-surface-container-lowest px-md font-label-md text-label-md text-outline">OR EMAIL</span>
            </div>

            {/* Form */}
            <form className="space-y-lg text-left" onSubmit={handleSubmit}>
              <div>
                <label className="block font-label-md text-label-md text-primary mb-xs uppercase tracking-wider" htmlFor="email">Email Address</label>
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-md top-1/2 -translate-y-1/2 text-outline">mail</span>
                  <input 
                    className="w-full pl-xl pr-md py-sm rounded-lg border border-outline-variant focus:border-secondary focus:ring-1 focus:ring-secondary outline-none transition-all duration-200 bg-transparent font-body-md text-body-md" 
                    id="email" 
                    type="email" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com" 
                    required 
                  />
                </div>
              </div>
              <div>
                <div className="flex justify-between items-center mb-xs">
                  <label className="block font-label-md text-label-md text-primary uppercase tracking-wider" htmlFor="password">Password</label>
                  <a className="font-label-md text-label-md text-secondary hover:underline transition-all" href="#">Forgot password?</a>
                </div>
                <div className="relative">
                  <span className="material-symbols-outlined absolute left-md top-1/2 -translate-y-1/2 text-outline">lock</span>
                  <input 
                    className="w-full pl-xl pr-md py-sm rounded-lg border border-outline-variant focus:border-secondary focus:ring-1 focus:ring-secondary outline-none transition-all duration-200 bg-transparent font-body-md text-body-md" 
                    id="password" 
                    type="password" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••" 
                    required 
                  />
                </div>
              </div>
              <div className="flex items-center">
                <input 
                  className="w-4 h-4 rounded border-outline-variant text-secondary focus:ring-secondary transition-all cursor-pointer" 
                  id="remember" 
                  type="checkbox" 
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                />
                <label className="ml-xs font-body-sm text-body-sm text-on-surface-variant cursor-pointer select-none" htmlFor="remember">Stay signed in for 30 days</label>
              </div>
              <button 
                type="submit" 
                disabled={loading}
                className="w-full bg-secondary hover:bg-on-secondary-container text-white py-md rounded-lg font-headline-md text-headline-md font-semibold transition-all duration-300 transform active:scale-[0.98] shadow-md hover:shadow-lg flex items-center justify-center gap-xs disabled:opacity-50"
              >
                {loading ? 'Signing In...' : 'Sign In'}
                {!loading && <span className="material-symbols-outlined">arrow_forward</span>}
              </button>
            </form>

            <footer className="mt-xl text-center">
              <p className="font-body-sm text-body-sm text-on-surface-variant">
                Don't have an account? <a className="text-secondary font-semibold hover:underline decoration-2 underline-offset-4" href="#">Create account</a>
              </p>
            </footer>
          </div>

          {/* Footer Meta */}
          <div className="mt-auto pt-xl flex flex-wrap justify-center gap-md font-label-md text-label-md text-outline opacity-60">
            <a className="hover:text-primary transition-colors" href="#">Privacy Policy</a>
            <a className="hover:text-primary transition-colors" href="#">Terms of Service</a>
            <a className="hover:text-primary transition-colors" href="#">Security</a>
          </div>
        </section>
      </main>
    </div>
  );
}
