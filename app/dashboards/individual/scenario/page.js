"use client";

import { useState } from "react";

export default function ScenarioPlanner() {
  const [purchaseAmount, setPurchaseAmount] = useState(1000);
  const [months, setMonths] = useState(12);

  const monthlyImpact = purchaseAmount / months;

  return (
    <div className="content-grid" style={{ gridTemplateColumns: '1fr 350px' }}>
      <div className="dashboard-panel">
        <div className="panel-title">Large Purchase Simulator</div>
        <p style={{color: 'var(--text-muted)'}}>Simulate the monthly impact of a large upcoming purchase.</p>
        
        <div style={{marginTop: '2rem', padding: '2rem', border: '1px solid var(--glass-border)', borderRadius: '12px'}}>
            <h4>Simulation Result</h4>
            <div className="stat-value" style={{color: 'var(--danger)', marginTop: '1rem'}}>
               -${monthlyImpact.toFixed(2)} / month
            </div>
            <p style={{marginTop: '1rem', color: 'var(--text-secondary)'}}>
               If you make a ${purchaseAmount} purchase and spread the cost over {months} months, you will need to reduce your overall monthly budget limits by ${monthlyImpact.toFixed(2)} to remain net-neutral.
            </p>
        </div>
      </div>

      <div className="dashboard-panel" style={{ alignSelf: 'start', position: 'sticky', top: '2rem' }}>
        <div className="panel-title">Variables</div>
        <div className="form-group" style={{marginBottom: '1rem'}}>
          <label>Purchase Amount ($)</label>
          <input type="number" value={purchaseAmount} onChange={e => setPurchaseAmount(Number(e.target.value))} style={{background: 'rgba(0,0,0,0.2)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--glass-border)', color: 'white'}} />
        </div>
        <div className="form-group">
          <label>Time Horizon (Months)</label>
          <input type="number" min="1" max="120" value={months} onChange={e => setMonths(Number(e.target.value) || 1)} style={{background: 'rgba(0,0,0,0.2)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--glass-border)', color: 'white'}} />
        </div>
      </div>
    </div>
  );
}
