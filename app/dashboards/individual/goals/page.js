"use client";

import { useEffect, useState } from "react";

export default function GoalsTracker() {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({ name: "", targetAmount: "", currentAmount: "0", deadline: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const res = await fetch("/api/goals");
      if (res.ok) {
        const data = await res.json();
        setGoals(data.goals);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/goals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        setFormData({ name: "", targetAmount: "", currentAmount: "0", deadline: "" });
        fetchData();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) return <div>Loading goals...</div>;

  return (
    <div className="content-grid" style={{ gridTemplateColumns: '1fr 350px' }}>
      <div className="dashboard-panel">
        <div className="panel-title">Your Goals</div>
        <div className="transaction-list">
          {goals.length === 0 ? <p style={{color: 'var(--text-muted)'}}>No goals set.</p> : null}
          {goals.map((g) => {
             const percent = Math.min((g.currentAmount / g.targetAmount) * 100, 100);
             return (
              <div key={g._id} className="transaction-item" style={{display: 'block', padding: '1.5rem'}}>
                <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '1rem'}}>
                   <h4>{g.name} <span style={{fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 'normal'}}>• Target Date: {new Date(g.deadline).toLocaleDateString()}</span></h4>
                   <span style={{color: 'var(--text-secondary)'}}>${g.currentAmount} / ${g.targetAmount}</span>
                </div>
                <div style={{width: '100%', height: '8px', background: 'rgba(255,255,255,0.1)', borderRadius: '4px'}}>
                   <div style={{width: `${percent}%`, height: '100%', background: 'var(--primary-indigo)', borderRadius: '4px'}}></div>
                </div>
              </div>
             )
          })}
        </div>
      </div>

      <div className="dashboard-panel" style={{ alignSelf: 'start', position: 'sticky', top: '2rem' }}>
        <div className="panel-title">Add Goal</div>
        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Goal Name</label>
            <input type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required placeholder="e.g. New Car" />
          </div>
          <div className="form-group">
            <label>Target Amount</label>
            <input type="number" value={formData.targetAmount} onChange={e => setFormData({...formData, targetAmount: e.target.value})} required placeholder="10000" />
          </div>
          <div className="form-group">
            <label>Currently Saved</label>
            <input type="number" value={formData.currentAmount} onChange={e => setFormData({...formData, currentAmount: e.target.value})} placeholder="0" />
          </div>
          <div className="form-group">
            <label>Target Date</label>
            <input type="date" value={formData.deadline} onChange={e => setFormData({...formData, deadline: e.target.value})} required />
          </div>
          <button type="submit" className="btn btn-primary" disabled={isSubmitting} style={{marginTop: '1rem'}}>
            {isSubmitting ? 'Saving...' : 'Set Goal'}
          </button>
        </form>
      </div>
    </div>
  );
}
