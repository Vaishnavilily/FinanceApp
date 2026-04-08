"use client";

import { useEffect, useState } from "react";
import styles from "../sme.module.css";

export default function SMEBanks() {
  const [banks, setBanks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({ institutionName: "", accountName: "", lastFour: "", balance: "" });

  useEffect(() => { fetchBanks(); }, []);

  const fetchBanks = async () => {
    try {
      const res = await fetch("/api/banks");
      if (res.ok) setBanks((await res.json()).banks);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/banks", {
        method: "POST",headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        setFormData({ institutionName: "", accountName: "", lastFour: "", balance: "" });
        fetchBanks();
      }
    } catch (err) { console.error(err); }
  };

  return (
    <>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem'}}>
          <h3 style={{margin: 0, color: 'var(--text-primary)'}}>Connected Bank Accounts</h3>
      </div>

      <div style={{display: 'grid', gridTemplateColumns: '1fr 350px', gap: '2rem', alignItems: 'start'}}>
          <div className={styles.panel}>
              <div className={styles.panelHeader} style={{marginBottom: 0, borderBottom: 'none'}}>
                  <h4 style={{margin: 0}}>Linked Institutions</h4>
              </div>
              {loading ? <p>Loading...</p> : (
                  <div style={{display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem'}}>
                     {banks.length === 0 && <p style={{textAlign: 'center', color: 'var(--text-muted)'}}>No banks connected.</p>}
                     {banks.map(b => (
                         <div key={b._id} style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.5rem', border: '1px solid #e2e8f0', borderRadius: '12px'}}>
                             <div style={{display: 'flex', alignItems: 'center', gap: '1rem'}}>
                                <div style={{width: '40px', height: '40px', borderRadius: '8px', background: 'var(--glass-highlight)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', color: 'var(--primary-indigo)'}}>
                                   <i className="fa-solid fa-building-columns"></i>
                                </div>
                                <div>
                                   <h4 style={{margin: '0 0 0.25rem 0'}}>{b.institutionName}</h4>
                                   <p style={{margin: 0, fontSize: '0.85rem', color: 'var(--text-muted)'}}>{b.accountName} <span style={{marginLeft: '0.5rem'}}>•••• {b.lastFour}</span></p>
                                </div>
                             </div>
                             <div style={{textAlign: 'right'}}>
                                <div style={{fontSize: '1.25rem', fontWeight: 'bold'}}>${b.balance.toLocaleString()}</div>
                                <span style={{fontSize: '0.75rem', color: 'var(--success)'}}><i className="fa-solid fa-circle-check"></i> Synced just now</span>
                             </div>
                         </div>
                     ))}
                  </div>
              )}
          </div>

          <div className={styles.panel}>
             <h4 style={{margin: '0 0 1.5rem 0'}}>Manual Connection (Plaid Mock)</h4>
             <form onSubmit={handleSubmit} style={{display: 'flex', flexDirection: 'column', gap: '1rem'}}>
                <div>
                    <label style={{display: 'block', fontSize: '0.85rem', marginBottom: '0.5rem', color: 'var(--text-secondary)'}}>Institution Name</label>
                    <input type="text" value={formData.institutionName} onChange={e=>setFormData({...formData, institutionName: e.target.value})} required placeholder="e.g. Chase Business" style={{width: '100%', padding: '0.75rem', borderRadius: '6px', border: '1px solid #cbd5e1'}} />
                </div>
                <div>
                    <label style={{display: 'block', fontSize: '0.85rem', marginBottom: '0.5rem', color: 'var(--text-secondary)'}}>Account Name</label>
                    <input type="text" value={formData.accountName} onChange={e=>setFormData({...formData, accountName: e.target.value})} required placeholder="e.g. Operating Auth" style={{width: '100%', padding: '0.75rem', borderRadius: '6px', border: '1px solid #cbd5e1'}} />
                </div>
                <div style={{display: 'flex', gap: '1rem'}}>
                    <div>
                        <label style={{display: 'block', fontSize: '0.85rem', marginBottom: '0.5rem', color: 'var(--text-secondary)'}}>Last 4 Digits</label>
                        <input type="text" maxLength="4" value={formData.lastFour} onChange={e=>setFormData({...formData, lastFour: e.target.value})} required placeholder="1234" style={{width: '100%', padding: '0.75rem', borderRadius: '6px', border: '1px solid #cbd5e1'}} />
                    </div>
                    <div>
                        <label style={{display: 'block', fontSize: '0.85rem', marginBottom: '0.5rem', color: 'var(--text-secondary)'}}>Current Balance</label>
                        <input type="number" value={formData.balance} onChange={e=>setFormData({...formData, balance: e.target.value})} required style={{width: '100%', padding: '0.75rem', borderRadius: '6px', border: '1px solid #cbd5e1'}} />
                    </div>
                </div>
                <button type="submit" className={styles.actionButton} style={{marginTop: '0.5rem', justifyContent: 'center'}}><i className="fa-solid fa-link"></i> Link Account</button>
             </form>
          </div>
      </div>
    </>
  );
}
