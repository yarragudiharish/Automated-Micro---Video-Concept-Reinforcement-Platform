import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import api from '../api';
import './ChatbotPage.css';

const SUGGESTIONS_DEFAULT = [
  'How to structure a Math concept?',
  'Tips for Science content creation',
  'How to make videos engaging?',
  'Optimal video length for students',
  'Real-world examples in Biology',
  'How to explain formulas simply?'
];

export default function ChatbotPage() {
  const { user } = useAuth();
  const [messages, setMessages] = useState([
    {
      role: 'bot',
      text: `Hello ${user?.name?.split(' ')[0]}! 👋 I'm ChatGPT. ${user?.role === 'teacher' ? "I'm here to help you create better educational content.\n\nAsk me about:\n• Structuring your lessons\n• Subject-specific tips" : "I'm here to help you learn better!\n\nAsk me about:\n• Concept explanations\n• Study tips\n• Subject help"}`,
      suggestions: SUGGESTIONS_DEFAULT.slice(0, 4)
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading]   = useState(false);
  const [suggestions, setSuggestions] = useState(SUGGESTIONS_DEFAULT);
  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    // Load subject-specific suggestions
    const fetchSuggestions = async () => {
      try {
        const { data } = await api.get('/chatbot/suggestions', { params: { subject: user?.subject } });
        if (data.success) setSuggestions(data.suggestions);
      } catch {}
    };
    fetchSuggestions();
  }, []);

  const sendMessage = async (text) => {
    const msg = (text || input).trim();
    if (!msg) return;
    setInput('');
    setMessages(p => [...p, { role: 'user', text: msg }]);
    setLoading(true);
    try {
      const { data } = await api.post('/chatbot/message', { message: msg, context: { subject: user?.subject } });
      setMessages(p => [...p, {
        role: 'bot',
        text: data.response.message,
        suggestions: data.response.suggestions
      }]);
    } catch {
      setMessages(p => [...p, { role: 'bot', text: "I'm having trouble right now. Please try again.", suggestions: [] }]);
    } finally {
      setLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([{
      role: 'bot',
      text: "Chat cleared! How can I help you create better content?",
      suggestions: SUGGESTIONS_DEFAULT.slice(0, 4)
    }]);
  };

  return (
    <div className="page-container">
      <Navbar />
      <div className="main-content">
        <div className="chatbot-layout">
          {/* Sidebar */}
          <div className="chatbot-sidebar animate-slide">
            <div className="sidebar-header">
              <div className="bot-avatar-lg">📓</div>
              <h2>NotebookLM</h2>
              <p>Your learning sources & guides</p>
            </div>

            <div className="sidebar-sources" style={{ background: 'var(--bg-card2)', padding: '12px', borderRadius: '8px', border: '1px solid var(--border)', marginBottom: '10px' }}>
               <h4 style={{ fontSize: '0.78rem', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '10px' }}>📚 Auto-Synced Sources</h4>
               <div className="source-item" style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '8px', background: 'var(--bg-card)', borderRadius: '6px', border: '1px solid rgba(108,99,255,0.2)' }}>
                 <span className="source-icon" style={{ fontSize: '1.2rem' }}>📄</span>
                 <div className="source-text" style={{ display: 'flex', flexDirection: 'column' }}>
                   <span className="source-title" style={{ fontSize: '0.85rem', fontWeight: 'bold' }}>{user?.subject || 'Global'} Syllabus</span>
                   <span className="source-meta" style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Current Context</span>
                 </div>
               </div>
               <button className="add-source-btn" style={{ width: '100%', marginTop: '10px', padding: '8px', background: 'transparent', border: '1px dashed var(--primary)', borderRadius: '6px', color: 'var(--primary)', cursor: 'pointer' }}>+ Add Source (PDF/Text)</button>
            </div>

            {user?.subject && (
              <div className="sidebar-subject-card">
                <span className="sidebar-label">Your Subject</span>
                <span className="sidebar-subject">{user.subject}</span>
              </div>
            )}

            <div className="sidebar-tips">
              <h4>💡 Quick Topics</h4>
              <div className="quick-chips">
                {suggestions.map((s, i) => (
                  <button key={i} className="quick-chip" onClick={() => sendMessage(s)}>{s}</button>
                ))}
              </div>
            </div>

            <div className="sidebar-info">
              <h4>🎯 What I can help with</h4>
              <ul>
                <li>Content structure & flow</li>
                <li>Subject-specific strategies</li>
                <li>Student engagement tips</li>
                <li>Video length optimization</li>
                <li>Example-based teaching</li>
              </ul>
            </div>
          </div>

          {/* Chat Window */}
          <div className="chat-window animate-fade">
            <div className="chat-window-header">
              <div className="chat-header-bot">
                <div className="bot-status-dot" />
                <span>ChatGPT Window</span>
                <span className="bot-online">Powered by AI</span>
              </div>
              <button className="btn btn-ghost btn-sm" onClick={clearChat}>Clear Chat</button>
            </div>

            <div className="chat-messages-full">
              {messages.map((msg, i) => (
                <div key={i} className={`chat-msg ${msg.role}`}>
                  {msg.role === 'bot' && <div className="chat-av bot-av" style={{ background: '#10a37f', color: '#fff', border: 'none' }}>✨</div>}
                  <div className={`chat-bubble-full ${msg.role}`}>
                    <p style={{ whiteSpace: 'pre-line' }}>{msg.text}</p>
                    {msg.suggestions?.length > 0 && (
                      <div className="chat-chips">
                        {msg.suggestions.map((s, j) => (
                          <button key={j} className="suggestion-chip" onClick={() => sendMessage(s)}>{s}</button>
                        ))}
                      </div>
                    )}
                  </div>
                  {msg.role === 'user' && (
                    <div className="chat-av user-av">{user?.name?.charAt(0)}</div>
                  )}
                </div>
              ))}
              {loading && (
                <div className="chat-msg bot">
                  <div className="chat-av bot-av" style={{ background: '#10a37f', color: '#fff', border: 'none' }}>✨</div>
                  <div className="chat-bubble-full bot typing-bubble">
                    <span /><span /><span />
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            <div className="chat-input-section">
              <div className="chat-input-wrap">
                <input
                  type="text"
                  className="form-input chat-main-input"
                  placeholder="Ask for content creation tips, subject ideas, or teaching strategies..."
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && !loading && sendMessage()}
                  disabled={loading}
                />
                <button className="btn btn-primary send-btn" onClick={() => sendMessage()} disabled={!input.trim() || loading}>
                  {loading ? <span className="spinner" style={{ width: 18, height: 18 }} /> : '↑ Send'}
                </button>
              </div>
              <p className="chat-hint">Press Enter or click Send · AI provides teaching tips and content strategies</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
