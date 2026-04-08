"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import styles from './sme.module.css';

export default function SMEDashboard() {
  const [stats, setStats] = useState({ invoiced: 0, unpaidBills: 0, customers: 0, cashFlow: 0 });
  const [recentActivity, setRecentActivity] = useState([]);

  useEffect(() => {
     async function fetchStats() {
         const [invRes, custRes, billRes, accRes, ledgRes] = await Promise.all([
             fetch('/api/invoices').catch(()=>({ok:false})),
             fetch('/api/customers').catch(()=>({ok:false})),
             fetch('/api/bills').catch(()=>({ok:false})),
             fetch('/api/accounts').catch(()=>({ok:false})),
             fetch('/api/ledgers').catch(()=>({ok:false}))
         ]);
         
         const newStats = { invoiced: 0, unpaidBills: 0, customers: 0, cashFlow: 0 };
         
         if(invRes.ok) {
             const data = await invRes.json();
             newStats.invoiced = data.invoices?.reduce((acc, curr) => acc + curr.amount, 0) || 0;
         }
         if(custRes.ok) {
             const data = await custRes.json();
             newStats.customers = data.customers?.length || 0;
         }
         if(billRes.ok) {
             const data = await billRes.json();
             newStats.unpaidBills = data.bills?.filter(b => b.status === 'unpaid').reduce((acc, curr) => acc + curr.amount, 0) || 0;
         }
         if(accRes.ok) {
             const data = await accRes.json();
             // Simple cash flow calculation based on asset accounts
             newStats.cashFlow = data.accounts?.filter(a => a.type === 'Asset').reduce((acc, curr) => acc + curr.balance, 0) || 0;
         }
         if(ledgRes.ok) {
             const data = await ledgRes.json();
             setRecentActivity(data.ledgers?.slice(0, 5) || []);
         }
         
         setStats(newStats);
     }
     fetchStats();
  }, []);

  return (
    <>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem'}}>
          <h3 style={{margin: 0, color: 'var(--text-primary)'}}>Business Overview</h3>
          <div style={{display: 'flex', gap: '1rem'}}>
             <Link href="/dashboards/sme/sales/invoices" className={styles.actionButton}><i className="fa-solid fa-plus"></i> Create Invoice</Link>
             <Link href="/dashboards/sme/accounting/transactions" className={styles.actionButtonOutline} style={{display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem', borderRadius: '6px', textDecoration: 'none', fontWeight: '500'}}><i className="fa-solid fa-plus"></i> Add Transaction</Link>
             <Link href="/dashboards/sme/purchases/bills" className={styles.actionButtonOutline} style={{display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem', borderRadius: '6px', textDecoration: 'none', fontWeight: '500'}}><i className="fa-solid fa-plus"></i> Add Bill</Link>
          </div>
      </div>

      <div className={styles.kpiGrid}>
        <div className={styles.kpiCard}>
            <div className={styles.kpiTitle}>Total Invoiced (YTD)</div>
            <div className={styles.kpiValue}>${stats.invoiced.toLocaleString()}</div>
        </div>
        <div className={styles.kpiCard}>
            <div className={styles.kpiTitle} style={{color: 'var(--danger)'}}>Total Unpaid Bills</div>
            <div className={styles.kpiValue}>${stats.unpaidBills.toLocaleString()}</div>
        </div>
        <div className={styles.kpiCard}>
            <div className={styles.kpiTitle}>Net Cash Flow</div>
            <div className={styles.kpiValue} style={{color: 'var(--success)'}}>${stats.cashFlow.toLocaleString()}</div>
        </div>
        <div className={styles.kpiCard}>
            <div className={styles.kpiTitle}>Total Customers</div>
            <div className={styles.kpiValue}>{stats.customers}</div>
        </div>
      </div>

      <div style={{display: 'grid', gridTemplateColumns: '1fr', gap: '2rem'}}>
        <div className={styles.panel}>
          <div className={styles.panelHeader}>
             <h3 style={{margin: 0, fontSize: '1.1rem'}}>Recent Activity</h3>
             <Link href="/dashboards/sme/accounting/transactions" style={{color: 'var(--primary-indigo)', textDecoration: 'none', fontSize: '0.9rem', fontWeight: '500'}}>View All</Link>
          </div>
          <table className={styles.table}>
             <thead>
                 <tr>
                     <th>Date</th>
                     <th>Description</th>
                     <th>Account</th>
                     <th style={{textAlign: 'right'}}>Amount</th>
                 </tr>
             </thead>
             <tbody>
                 {recentActivity.length === 0 ? (
                    <tr>
                        <td colSpan="4" style={{textAlign: 'center', color: 'var(--text-muted)'}}>No recent activity found.</td>
                    </tr>
                 ) : (
                    recentActivity.map(ledger => (
                        <tr key={ledger._id}>
                            <td>{new Date(ledger.date).toLocaleDateString()}</td>
                            <td>{ledger.description}</td>
                            <td>{ledger.account}</td>
                            <td style={{textAlign: 'right', color: ledger.credit > 0 ? 'var(--success)' : (ledger.debit > 0 ? 'var(--danger)' : 'inherit'), fontWeight: '500'}}>
                                {ledger.credit > 0 ? `+$${ledger.credit.toLocaleString()}` : `-$${ledger.debit.toLocaleString()}`}
                            </td>
                        </tr>
                    ))
                 )}
             </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
