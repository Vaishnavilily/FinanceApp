"use client";

import { useState } from "react";

export default function AIAssistant() {
  const [messages, setMessages] = useState([
    { role: 'assistant', text: 'Hello! I am Finflow AI. Since you requested a placeholder, I am currently running in mock mode. Ask me anything about your finances!' }
  ]);
  const [input, setInput] = useState("");

  const handleSend = (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    
    setMessages(prev => [...prev, { role: 'user', text: input }]);
    const currentInput = input;
    setInput("");

    setTimeout(() => {
       setMessages(prev => [...prev, { role: 'assistant', text: `You asked: "${currentInput}". To upgrade this assistant to a real LLM, connect an OpenAI API key in the Next.js backend!` }]);
    }, 1000);
  };

  return (
    <div className="dashboard-panel" style={{height: '600px', display: 'flex', flexDirection: 'column'}}>
      <div className="panel-title">Finflow AI <span className="badge sme" style={{marginLeft: '1rem'}}>Beta</span></div>
      
      <div style={{flex: 1, overflowY: 'auto', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '1rem'}}>
         {messages.map((m, i) => (
            <div key={i} style={{ alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start', background: m.role === 'user' ? 'var(--primary-blue)' : 'var(--bg-surface)', padding: '1rem 1.5rem', borderRadius: '1rem', borderBottomRightRadius: m.role==='user'?'0':'1rem', borderBottomLeftRadius: m.role==='assistant'?'0':'1rem', maxWidth: '70%', border: m.role === 'assistant' ? '1px solid var(--glass-border)' : 'none' }}>
               {m.text}
            </div>
         ))}
      </div>

      <form onSubmit={handleSend} style={{display: 'flex', gap: '1rem', marginTop: '1rem'}}>
         <input type="text" value={input} onChange={e=>setInput(e.target.value)} placeholder="Type your message..." style={{flex: 1, background: 'rgba(0,0,0,0.2)', border: '1px solid var(--glass-border)', padding: '1rem', borderRadius: '12px', color: 'white', outline:'none'}} />
         <button type="submit" className="btn btn-primary"><i className="fa-solid fa-paper-plane"></i></button>
      </form>
    </div>
  );
}
