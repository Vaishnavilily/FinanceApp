"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useTheme } from "../../ThemeContext";

export default function IndividualLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState(null);
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    const fetchUser = async () => {
      const res = await fetch("/api/auth/me");
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
      } else {
        router.push("/");
      }
    };
    fetchUser();
  }, [router]);

  const navLinks = [
    { name: "Dashboard", path: "/dashboards/individual", icon: "fa-solid fa-house" },
    { name: "Transactions", path: "/dashboards/individual/transactions", icon: "fa-solid fa-list" },
    { name: "Budget Manager", path: "/dashboards/individual/budget", icon: "fa-solid fa-wallet" },
    { name: "Goal Tracker", path: "/dashboards/individual/goals", icon: "fa-solid fa-bullseye" },
    { name: "Tax Planner", path: "/dashboards/individual/tax", icon: "fa-solid fa-file-invoice-dollar" },
    { name: "Cash Forecast", path: "/dashboards/individual/forecast", icon: "fa-solid fa-chart-line" },
    { name: "Scenario Planner", path: "/dashboards/individual/scenario", icon: "fa-solid fa-code-merge" },
    { name: "Alerts", path: "/dashboards/individual/alerts", icon: "fa-solid fa-bell" },
    { name: "AI Assistant", path: "/dashboards/individual/assistant", icon: "fa-solid fa-robot" },
  ];

  if (!user) return <div style={{color: 'white', padding: '2rem'}}>Loading...</div>;

  return (
    <div className="dashboard-layout">
      <aside className="sidebar">
        <div className="sidebar-logo">
          Finflow. <span className="badge ind">IND</span>
        </div>

        <ul className="nav-links">
          {navLinks.map((link) => (
            <li key={link.name}>
              <Link
                href={link.path}
                className={`nav-link ${pathname === link.path ? "active" : ""}`}
              >
                <i className={link.icon}></i> {link.name}
              </Link>
            </li>
          ))}
        </ul>
      </aside>
      
      <main className="main-content">
         <header className="dash-header">
           <h2>Personal Wealth</h2>
           <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
             <button 
                onClick={toggleTheme} 
                style={{ background: 'none', border: '1px solid var(--glass-border)', padding: '0.4rem 0.8rem', borderRadius: '8px', color: 'var(--text-primary)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                {theme === 'dark' ? <><i className="fa-solid fa-sun"></i> Light</> : <><i className="fa-solid fa-moon"></i> Dark</>}
             </button>
             <button
                onClick={() => {
                  document.cookie = "token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
                  window.location.href = "/";
                }}
                style={{ background: 'transparent', border: '1px solid var(--primary-teal)', padding: '0.4rem 0.8rem', borderRadius: '8px', color: 'var(--primary-teal)', cursor: 'pointer', fontSize: '0.9rem', fontWeight: '500' }}
             >
                Sign Out
             </button>
             <div className="user-profile">
                 <span>{user.name}</span>
                 <div className="avatar">
                    {user.name.charAt(0)}
                 </div>
             </div>
           </div>
         </header>
        {children}
      </main>
    </div>
  );
}
