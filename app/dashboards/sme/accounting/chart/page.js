"use client";

import { useEffect, useState } from "react";
import styles from "../../sme.module.css";

export default function SMEChartOfAccounts() {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({ code: "", name: "", type: "Asset", balance: "" });

  useEffect(() => { fetchAccounts(); }, []);

  const fetchAccounts = async () => {
    try {
      const res = await fetch("/api/accounts");
      if (res.ok) setAccounts((await res.json()).accounts);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/accounts", {
        method: "POST",headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        setFormData({ code: "", name: "", type: "Asset", balance: "" });
        fetchAccounts();
      }
    } catch (err) { console.error(err); }
  };

  return (
    <>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem'}}>
          <h3 style={{margin: 0, color: 'var(--text-primary)'}}>Chart of Accounts</h3>
      </div>

      <div style={{display: 'grid', gridTemplateColumns: '1fr 350px', gap: '2rem', alignItems: 'start'}}>
          <div className={styles.panel}>
              <div className={styles.panelHeader} style={{marginBottom: 0, borderBottom: 'none'}}>
                  <h4 style={{margin: 0}}>General Ledger Accounts</h4>
              </div>
              {loading ? <p>Loading...</p> : (
                  <table className={styles.table}>
                     <thead>
                         <tr>
                             <th>Account Code</th>
                             <th>Account Name</th>
                             <th>Type</th>
                             <th style={{textAlign: 'right'}}>Current Balance</th>
                         </tr>
                     </thead>
                     <tbody>
                         {accounts.length === 0 && <tr><td colSpan="4" style={{textAlign: 'center'}}>No accounts set up.</td></tr>}
                         {accounts.map(acc => (
                             <tr key={acc._id}>
                                 <td style={{color: 'var(--text-muted)', fontWeight: '500'}}>{acc.code}</td>
                                 <td style={{fontWeight: '500'}}>{acc.name}</td>
                                 <td><span className={styles.badgeSuccess} style={{background: 'var(--glass-highlight)', color: 'var(--text-secondary)'}}>{acc.type}</span></td>
                                 <td style={{textAlign: 'right', fontWeight: 'bold'}}>${acc.balance.toLocaleString()}</td>
                             </tr>
                         ))}
                     </tbody>
                  </table>
              )}
          </div>

          <div className={styles.panel}>
             <h4 style={{margin: '0 0 1.5rem 0'}}>Create New Account</h4>
             <form onSubmit={handleSubmit} style={{display: 'flex', flexDirection: 'column', gap: '1rem'}}>
                <div>
                    <label style={{display: 'block', fontSize: '0.85rem', marginBottom: '0.5rem', color: 'var(--text-secondary)'}}>Account Code</label>
                    <input type="text" value={formData.code} onChange={e=>setFormData({...formData, code: e.target.value})} required placeholder="e.g. 1000" style={{width: '100%', padding: '0.75rem', borderRadius: '6px', border: '1px solid #cbd5e1'}} />
                </div>
                <div>
                    <label style={{display: 'block', fontSize: '0.85rem', marginBottom: '0.5rem', color: 'var(--text-secondary)'}}>Account Name</label>
                    <input type="text" value={formData.name} onChange={e=>setFormData({...formData, name: e.target.value})} required placeholder="e.g. Cash in Bank" style={{width: '100%', padding: '0.75rem', borderRadius: '6px', border: '1px solid #cbd5e1'}} />
                </div>
                <div>
                    <label style={{display: 'block', fontSize: '0.85rem', marginBottom: '0.5rem', color: 'var(--text-secondary)'}}>Account Type</label>
                    <select value={formData.type} onChange={e=>setFormData({...formData, type: e.target.value})} style={{width: '100%', padding: '0.75rem', borderRadius: '6px', border: '1px solid #cbd5e1'}}>
                        <option value="Asset">Asset</option>
                        <option value="Liability">Liability</option>
                        <option value="Equity">Equity</option>
                        <option value="Revenue">Revenue</option>
                        <option value="Expense">Expense</option>
                    </select>
                </div>
                <div>
                    <label style={{display: 'block', fontSize: '0.85rem', marginBottom: '0.5rem', color: 'var(--text-secondary)'}}>Opening Balance ($)</label>
                    <input type="number" value={formData.balance} onChange={e=>setFormData({...formData, balance: e.target.value})} style={{width: '100%', padding: '0.75rem', borderRadius: '6px', border: '1px solid #cbd5e1'}} />
                </div>
                <button type="submit" className={styles.actionButton} style={{marginTop: '0.5rem', justifyContent: 'center'}}>Add Account</button>
             </form>
          </div>
      </div>
    </>
  );
}
