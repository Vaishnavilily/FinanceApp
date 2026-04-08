"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "./ThemeContext";

export default function Home() {
  const router = useRouter();
  const [isLogin, setIsLogin] = useState(true);
  
  // SME State
  const [smeName, setSmeName] = useState("");
  const [smeEmail, setSmeEmail] = useState("");
  const [smePassword, setSmePassword] = useState("");
  
  // Individual State
  const [indName, setIndName] = useState("");
  const [indEmail, setIndEmail] = useState("");
  const [indPassword, setIndPassword] = useState("");
  
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const toggleAuthMode = () => {
    setIsLogin(!isLogin);
    setError(null);
  };

  const handleAuth = async (e, role) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    
    const name = role === "sme" ? smeName : indName;
    const email = role === "sme" ? smeEmail : indEmail;
    const password = role === "sme" ? smePassword : indPassword;

    const endpoint = isLogin ? "/api/auth/login" : "/api/auth/register";
    const payload = isLogin ? { email, password, role } : { name, email, password, role };

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (res.ok) {
        if (role === "sme") {
          window.location.href = "/dashboards/sme";
        } else {
          window.location.href = "/dashboards/individual";
        }
      } else {
        setError(data.error || "Authentication failed");
        setLoading(false);
      }
    } catch (err) {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  };

  const { theme, toggleTheme } = useTheme();

  return (
    <>
      <nav className="navbar">
        <div className="logo">Finflow.</div>
        <button 
          onClick={toggleTheme} 
          style={{ background: 'none', border: '1px solid var(--glass-border)', padding: '0.5rem 1rem', borderRadius: '8px', color: 'var(--text-primary)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          {theme === 'dark' ? <><i className="fa-solid fa-sun"></i> Light Mode</> : <><i className="fa-solid fa-moon"></i> Dark Mode</>}
        </button>
      </nav>

      <main className="landing-container">
        <header className="landing-header">
          <h1>Master Your Finances.</h1>
          <p>
            One powerful platform. Two tailored experiences. Designed to scale
            with your business or optimize your personal wealth.
          </p>
        </header>

        {error && <div style={{ color: "var(--danger)", marginBottom: "1rem" }}>{error}</div>}

        <section className="auth-grid">
          {/* SME Login Card */}
          <div className="auth-card sme-card">
            <div className="auth-icon">
              <i className="fa-solid fa-building"></i>
            </div>
            <h2>Finflow SME</h2>
            <p>
              Advanced tools for payroll, invoicing, and business cashflow
              tracking. Keep your enterprise moving forward.
            </p>

            <form className="auth-form" onSubmit={(e) => handleAuth(e, "sme")}>
              {!isLogin && (
                <div className="form-group">
                  <label htmlFor="sme-name">Company Name</label>
                  <input
                    type="text"
                    id="sme-name"
                    placeholder="Acme Corp"
                    value={smeName}
                    onChange={(e) => setSmeName(e.target.value)}
                    required
                  />
                </div>
              )}
              <div className="form-group">
                <label htmlFor="sme-email">Work Email</label>
                <input
                  type="email"
                  id="sme-email"
                  placeholder="admin@company.com"
                  value={smeEmail}
                  onChange={(e) => setSmeEmail(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="sme-password">Password</label>
                <input
                  type="password"
                  id="sme-password"
                  placeholder="••••••••"
                  value={smePassword}
                  onChange={(e) => setSmePassword(e.target.value)}
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                <i className={`fa-solid ${isLogin ? 'fa-arrow-right-to-bracket' : 'fa-user-plus'}`}></i> 
                {isLogin ? " Sign in to Workspace" : " Create Account"}
              </button>
              
              <div style={{textAlign: 'center', marginTop: '0.5rem'}}>
                <button type="button" onClick={toggleAuthMode} style={{background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '0.9rem', textDecoration: 'underline'}}>
                  {isLogin ? "Need to register? Sign up here" : "Already have an account? Sign in"}
                </button>
              </div>
            </form>
          </div>

          {/* Individual Login Card */}
          <div className="auth-card ind-card">
            <div className="auth-icon">
              <i className="fa-solid fa-user"></i>
            </div>
            <h2>Finflow Individual</h2>
            <p>
              Personal wealth management, budgeting, and expense tracking. Total
              control over your everyday finances.
            </p>

            <form className="auth-form" onSubmit={(e) => handleAuth(e, "individual")}>
              {!isLogin && (
                <div className="form-group">
                  <label htmlFor="ind-name">Full Name</label>
                  <input
                    type="text"
                    id="ind-name"
                    placeholder="John Doe"
                    value={indName}
                    onChange={(e) => setIndName(e.target.value)}
                    required
                  />
                </div>
              )}
              <div className="form-group">
                <label htmlFor="ind-email">Personal Email</label>
                <input
                  type="email"
                  id="ind-email"
                  placeholder="you@example.com"
                  value={indEmail}
                  onChange={(e) => setIndEmail(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="ind-password">Password</label>
                <input
                  type="password"
                  id="ind-password"
                  placeholder="••••••••"
                  value={indPassword}
                  onChange={(e) => setIndPassword(e.target.value)}
                  required
                />
              </div>
              <button type="submit" className="btn btn-teal" disabled={loading}>
                <i className={`fa-solid ${isLogin ? 'fa-arrow-right-to-bracket' : 'fa-user-plus'}`}></i> 
                {isLogin ? " View Dashboard" : " Create Account"}
              </button>
              
              <div style={{textAlign: 'center', marginTop: '0.5rem'}}>
                <button type="button" onClick={toggleAuthMode} style={{background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '0.9rem', textDecoration: 'underline'}}>
                  {isLogin ? "Need an account? Sign up here" : "Already have an account? Sign in"}
                </button>
              </div>
            </form>
          </div>
        </section>
      </main>
    </>
  );
}
