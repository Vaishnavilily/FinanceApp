"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from 'next/link';
import styles from './sme.module.css';
import { useTheme } from "../../ThemeContext";

export default function SMELayout({ children }) {
  const [user, setUser] = useState(null);
  const { theme, toggleTheme } = useTheme();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    // Basic protection logic
    fetch("/api/auth/me")
      .then((res) => {
        if (!res.ok) throw new Error("Not authenticated");
        return res.json();
      })
      .then((data) => {
        if (data.user?.role !== "sme") {
          router.push("/");
        } else {
          setUser(data.user);
        }
      })
      .catch(() => router.push("/"));
  }, [router]);

  const isActive = (path) => pathname === path ? styles.navLinkActive : "";

  if (!user) return <div style={{padding: '2rem'}}>Loading...</div>;

  return (
    <div className={styles.smeLayout}>
      <aside className={styles.sidebar}>
        <div className={styles.logo}>
          <i className="fa-solid fa-building-columns"></i>
          Finflow SME
        </div>
        
        <div style={{overflowY: 'auto', flex: 1, paddingBottom: '2rem'}}>
            <div className={styles.navSection}>
                <ul className={styles.navLinks}>
                    <li><Link href="/dashboards/sme" className={`${styles.navLink} ${isActive('/dashboards/sme')}`}><i className="fa-solid fa-chart-pie"></i> Dashboard</Link></li>
                </ul>
            </div>

            <div className={styles.navSection}>
                <div className={styles.navSectionTitle}>Sales</div>
                <ul className={styles.navLinks}>
                    <li><Link href="/dashboards/sme/sales/invoices" className={`${styles.navLink} ${isActive('/dashboards/sme/sales/invoices')}`}><i className="fa-solid fa-file-invoice-dollar"></i> Invoices</Link></li>
                    <li><Link href="/dashboards/sme/sales/customers" className={`${styles.navLink} ${isActive('/dashboards/sme/sales/customers')}`}><i className="fa-solid fa-users"></i> Customers</Link></li>
                    <li><Link href="/dashboards/sme/sales/estimates" className={`${styles.navLink} ${isActive('/dashboards/sme/sales/estimates')}`}><i className="fa-solid fa-file-signature"></i> Estimates</Link></li>
                </ul>
            </div>

            <div className={styles.navSection}>
                <div className={styles.navSectionTitle}>Purchases</div>
                <ul className={styles.navLinks}>
                    <li><Link href="/dashboards/sme/purchases/bills" className={`${styles.navLink} ${isActive('/dashboards/sme/purchases/bills')}`}><i className="fa-solid fa-receipt"></i> Bills</Link></li>
                    <li><Link href="/dashboards/sme/purchases/vendors" className={`${styles.navLink} ${isActive('/dashboards/sme/purchases/vendors')}`}><i className="fa-solid fa-truck-fast"></i> Vendors</Link></li>
                </ul>
            </div>

            <div className={styles.navSection}>
                <div className={styles.navSectionTitle}>Accounting & Reports</div>
                <ul className={styles.navLinks}>
                    <li><Link href="/dashboards/sme/accounting/transactions" className={`${styles.navLink} ${isActive('/dashboards/sme/accounting/transactions')}`}><i className="fa-solid fa-list-check"></i> Transactions</Link></li>
                    <li><Link href="/dashboards/sme/accounting/chart" className={`${styles.navLink} ${isActive('/dashboards/sme/accounting/chart')}`}><i className="fa-solid fa-diagram-project"></i> Chart of Accounts</Link></li>
                    <li><Link href="/dashboards/sme/reports" className={`${styles.navLink} ${isActive('/dashboards/sme/reports')}`}><i className="fa-solid fa-chart-column"></i> Standard Reports</Link></li>
                </ul>
            </div>
            
            <div className={styles.navSection}>
                <div className={styles.navSectionTitle}>Banking</div>
                <ul className={styles.navLinks}>
                    <li><Link href="/dashboards/sme/banking" className={`${styles.navLink} ${isActive('/dashboards/sme/banking')}`}><i className="fa-solid fa-building-columns"></i> Connect Accounts</Link></li>
                </ul>
            </div>
        </div>
      </aside>

      <main className={styles.mainContent}>
        <header className={styles.header}>
            <h2 className={styles.headerTitle}>Finflow Accounting</h2>
            <div className={styles.userProfile}>
                <button 
                  onClick={toggleTheme} 
                  style={{ background: 'none', border: '1px solid var(--glass-border)', padding: '0.4rem 0.8rem', borderRadius: '8px', color: 'var(--text-primary)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  {theme === 'dark' ? <><i className="fa-solid fa-sun"></i> Light</> : <><i className="fa-solid fa-moon"></i> Dark</>}
                </button>
                <span style={{fontSize: '0.9rem', color: 'var(--text-secondary)'}}>{user.email}</span>
                <div style={{background: 'var(--primary-indigo)', color: 'white', width: '36px', height: '36px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold'}}>
                    {user.email.charAt(0).toUpperCase()}
                </div>
                <button
                onClick={() => {
                  document.cookie = "token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
                  window.location.href = "/";
                }}
                className={styles.actionButtonOutline}
                style={{padding: '0.4rem 0.8rem', marginLeft: '1rem'}}
              >
                Sign Out
              </button>
            </div>
        </header>

        <section className={styles.contentArea}>
          {children}
        </section>
      </main>
    </div>
  );
}
