"use client";

import { useEffect, useState } from "react";
import styles from "../../sme.module.css";

export default function SMELedgers() {
  const [ledgers, setLedgers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({ date: "", description: "", account: "1000 Cash", debit: "", credit: "" });

  useEffect(() => { fetchLedgers(); }, []);

  const fetchLedgers = async () => {
    try {
      const res = await fetch("/api/ledgers");
      if (res.ok) setLedgers((await res.json()).ledgers);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...formData, debit: formData.debit || 0, credit: formData.credit || 0 };
      const res = await fetch("/api/ledgers", {
        method: "POST",headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setFormData({ date: "", description: "", account: "1000 Cash", debit: "", credit: "" });
        fetchLedgers();
      }
    } catch (err) { console.error(err); }
  };

  return (
    <>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem'}}>
          <h3 style={{margin: 0, color: 'var(--text-primary)'}}>Accounting Ledger (Double Entry)</h3>
      </div>

      <div style={{display: 'grid', gridTemplateColumns: '1fr 350px', gap: '2rem', alignItems: 'start'}}>
          <div className={styles.panel}>
              <div className={styles.panelHeader} style={{marginBottom: 0, borderBottom: 'none'}}>
                  <h4 style={{margin: 0}}>Journal Entries</h4>
              </div>
              {loading ? <p>Loading...</p> : (
                  <table className={styles.table}>
                     <thead>
                         <tr>
                             <th>Date</th>
                             <th>Account</th>
                             <th>Description</th>
                             <th style={{textAlign: 'right'}}>Debit (DR)</th>
                             <th style={{textAlign: 'right'}}>Credit (CR)</th>
                         </tr>
                     </thead>
                     <tbody>
                         {ledgers.length === 0 && <tr><td colSpan="5" style={{textAlign: 'center'}}>No journal entries.</td></tr>}
                         {ledgers.map(l => (
                             <tr key={l._id}>
                                 <td style={{color: 'var(--text-muted)'}}>{new Date(l.date).toLocaleDateString()}</td>
                                 <td style={{fontWeight: '500'}}>{l.account}</td>
                                 <td>{l.description}</td>
                                 <td style={{textAlign: 'right', fontWeight: '500'}}>{l.debit > 0 ? `$${l.debit.toLocaleString()}` : '-'}</td>
                                 <td style={{textAlign: 'right', fontWeight: '500'}}>{l.credit > 0 ? `$${l.credit.toLocaleString()}` : '-'}</td>
                             </tr>
                         ))}
                     </tbody>
                  </table>
              )}
          </div>

          <div className={styles.panel}>
             <h4 style={{margin: '0 0 1.5rem 0'}}>Post Journal Entry</h4>
             <form onSubmit={handleSubmit} style={{display: 'flex', flexDirection: 'column', gap: '1rem'}}>
                <div>
                    <label style={{display: 'block', fontSize: '0.85rem', marginBottom: '0.5rem', color: 'var(--text-secondary)'}}>Date</label>
                    <input type="date" value={formData.date} onChange={e=>setFormData({...formData, date: e.target.value})} required style={{width: '100%', padding: '0.75rem', borderRadius: '6px', border: '1px solid #cbd5e1'}} />
                </div>
                <div>
                    <label style={{display: 'block', fontSize: '0.85rem', marginBottom: '0.5rem', color: 'var(--text-secondary)'}}>Account</label>
                    <input type="text" value={formData.account} onChange={e=>setFormData({...formData, account: e.target.value})} required style={{width: '100%', padding: '0.75rem', borderRadius: '6px', border: '1px solid #cbd5e1'}} />
                </div>
                <div>
                    <label style={{display: 'block', fontSize: '0.85rem', marginBottom: '0.5rem', color: 'var(--text-secondary)'}}>Description</label>
                    <input type="text" value={formData.description} onChange={e=>setFormData({...formData, description: e.target.value})} required style={{width: '100%', padding: '0.75rem', borderRadius: '6px', border: '1px solid #cbd5e1'}} />
                </div>
                <div style={{display: 'flex', gap: '1rem'}}>
                    <div>
                        <label style={{display: 'block', fontSize: '0.85rem', marginBottom: '0.5rem', color: 'var(--text-secondary)'}}>Debit</label>
                        <input type="number" value={formData.debit} onChange={e=>setFormData({...formData, debit: e.target.value})} style={{width: '100%', padding: '0.75rem', borderRadius: '6px', border: '1px solid #cbd5e1'}} />
                    </div>
                    <div>
                        <label style={{display: 'block', fontSize: '0.85rem', marginBottom: '0.5rem', color: 'var(--text-secondary)'}}>Credit</label>
                        <input type="number" value={formData.credit} onChange={e=>setFormData({...formData, credit: e.target.value})} style={{width: '100%', padding: '0.75rem', borderRadius: '6px', border: '1px solid #cbd5e1'}} />
                    </div>
                </div>
                <button type="submit" className={styles.actionButton} style={{marginTop: '0.5rem', justifyContent: 'center'}}>Post Entry</button>
             </form>
          </div>
      </div>
    </>
  );
}
