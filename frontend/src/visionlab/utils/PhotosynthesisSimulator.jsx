import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

const STEPS = [
  { title: 'Light Absorption', desc: 'Chlorophyll in the chloroplast absorbs sunlight (photons). Light energy is captured by Photosystem I and II.' },
  { title: 'Water Splitting (Photolysis)', desc: 'Water molecules are split by light energy: 2H₂O → 4H⁺ + 4e⁻ + O₂. Oxygen is released as a by-product.' },
  { title: 'Light Reactions (ATP & NADPH)', desc: 'Energy from light drives the production of ATP and NADPH through the electron transport chain.' },
  { title: 'Calvin Cycle (Dark Reactions)', desc: 'CO₂ is fixed into glucose using ATP and NADPH: 6CO₂ + 6H₂O + light → C₆H₁₂O₆ + 6O₂.' },
];

export default function PhotosynthesisSimulator() {
  const navigate = useNavigate();
  const canvasRef = useRef(null);
  const [light, setLight]     = useState(60);
  const [co2, setCo2]         = useState(50);
  const [water, setWater]     = useState(70);
  const [step, setStep]       = useState(0);
  const [running, setRunning] = useState(false);
  const animRef = useRef(null);
  const t = useRef(0);

  // Compute O2 production rate
  const rate = Math.round((light / 100) * (co2 / 100) * (water / 100) * 100);

  // Canvas animation — animated leaf + photon particles
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;

    const photons = Array.from({ length: 14 }, (_, i) => ({
      x: Math.random() * W, y: Math.random() * 20,
      vy: 0.8 + Math.random(), color: `hsl(${45 + i * 8},100%,60%)`
    }));
    const bubbles = Array.from({ length: 8 }, (_, i) => ({
      x: W / 2 + (Math.random() - 0.5) * 60,
      y: H * 0.55 + Math.random() * 30,
      r: 4 + Math.random() * 6, vy: -0.6 - Math.random() * 0.8
    }));

    function draw() {
      ctx.clearRect(0, 0, W, H);

      // Sky background
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      const alpha = light / 100;
      sky.addColorStop(0, `rgba(135,206,250,${alpha})`);
      sky.addColorStop(1, `rgba(144,238,144,0.3)`);
      ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);

      // Sun
      ctx.beginPath();
      ctx.arc(W - 50, 50, 30 * (light / 100) + 10, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,215,0,${0.4 + light / 200})`;
      ctx.fill();

      // Leaf body
      ctx.save();
      ctx.translate(W / 2, H / 2 + 10);
      const pulse = Math.sin(t.current * 0.04) * 3;
      ctx.scale(1 + pulse * 0.004, 1 + pulse * 0.004);
      ctx.beginPath();
      ctx.ellipse(0, 0, 80, 50, -Math.PI / 6, 0, Math.PI * 2);
      const leafGrad = ctx.createRadialGradient(0, 0, 10, 0, 0, 80);
      const green = Math.round(120 + (water / 100) * 50);
      leafGrad.addColorStop(0, `rgb(50,${green},50)`);
      leafGrad.addColorStop(1, `rgb(20,${green - 40},20)`);
      ctx.fillStyle = leafGrad; ctx.fill();
      // Midrib
      ctx.beginPath(); ctx.moveTo(-75, 0); ctx.lineTo(75, 0);
      ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.lineWidth = 2; ctx.stroke();
      ctx.restore();

      // Photons (only when light > 20)
      if (light > 20) {
        photons.forEach(p => {
          p.y += p.vy * (light / 60);
          if (p.y > H * 0.55) { p.y = 0; p.x = Math.random() * W; }
          ctx.beginPath(); ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
          ctx.fillStyle = p.color; ctx.globalAlpha = 0.7; ctx.fill(); ctx.globalAlpha = 1;
        });
      }

      // O₂ bubbles (only when rate > 30)
      if (rate > 30) {
        bubbles.forEach(b => {
          b.y += b.vy;
          if (b.y < 0) { b.y = H * 0.55; b.x = W / 2 + (Math.random() - 0.5) * 60; }
          ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(100,180,255,0.8)'; ctx.lineWidth = 1.5;
          ctx.fillStyle = 'rgba(200,240,255,0.3)'; ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#3b82f6'; ctx.font = '8px sans-serif';
          ctx.fillText('O₂', b.x - 6, b.y + 3);
        });
      }

      // CO₂ label
      ctx.fillStyle = `rgba(100,100,100,${co2 / 100})`;
      ctx.font = 'bold 13px sans-serif';
      ctx.fillText(`CO₂: ${co2}%`, 14, H - 14);

      t.current++;
      animRef.current = requestAnimationFrame(draw);
    }
    animRef.current = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animRef.current);
  }, [light, co2, water, rate]);

  // Step auto-advance
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setStep(s => (s + 1) % STEPS.length), 2000);
    return () => clearInterval(id);
  }, [running]);

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg,#f0fdf4,#ecfdf5)', padding: '24px 16px', fontFamily: 'Inter,sans-serif' }}>
      <button onClick={() => navigate('/chemistry')} style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'none', border: 'none', color: '#16a34a', fontWeight: 600, cursor: 'pointer', marginBottom: 20, fontSize: 15 }}>← Back to Biology</button>
      <h1 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#14532d', marginBottom: 6 }}>🌿 Photosynthesis Simulator</h1>
      <p style={{ color: '#4b7c5b', marginBottom: 24 }}>Adjust light, CO₂, and water to observe how plants produce glucose and oxygen.</p>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, maxWidth: 900 }}>
        {/* Canvas */}
        <div style={{ background: '#fff', borderRadius: 16, padding: 16, boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}>
          <canvas ref={canvasRef} width={340} height={260} style={{ width: '100%', borderRadius: 10, border: '2px solid #bbf7d0' }} />
          <div style={{ marginTop: 14, textAlign: 'center', background: '#f0fdf4', borderRadius: 10, padding: '10px 16px' }}>
            <span style={{ fontSize: 13, color: '#4b7c5b' }}>O₂ Production Rate</span>
            <div style={{ fontSize: '2rem', fontWeight: 800, color: rate > 60 ? '#16a34a' : rate > 30 ? '#ca8a04' : '#ef4444' }}>{rate}%</div>
            <div style={{ height: 8, background: '#e2e8f0', borderRadius: 4, overflow: 'hidden', marginTop: 6 }}>
              <div style={{ width: `${rate}%`, height: '100%', background: rate > 60 ? '#16a34a' : '#f59e0b', transition: 'width 0.5s' }} />
            </div>
          </div>
        </div>

        {/* Controls */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {[
            { label: '☀️ Light Intensity', val: light, set: setLight, color: '#f59e0b' },
            { label: '💨 CO₂ Concentration', val: co2, set: setCo2, color: '#64748b' },
            { label: '💧 Water Availability', val: water, set: setWater, color: '#3b82f6' },
          ].map(ctrl => (
            <div key={ctrl.label} style={{ background: '#fff', borderRadius: 12, padding: 16, boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <span style={{ fontWeight: 600, color: '#1e293b', fontSize: 14 }}>{ctrl.label}</span>
                <span style={{ fontWeight: 700, color: ctrl.color }}>{ctrl.val}%</span>
              </div>
              <input type="range" min={0} max={100} value={ctrl.val} onChange={e => ctrl.set(+e.target.value)}
                style={{ width: '100%', accentColor: ctrl.color }} />
            </div>
          ))}

          {/* Reaction Steps */}
          <div style={{ background: '#fff', borderRadius: 12, padding: 16, boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <span style={{ fontWeight: 700, fontSize: 14, color: '#14532d' }}>🔬 Reaction Steps</span>
              <button onClick={() => setRunning(r => !r)} style={{ padding: '4px 12px', borderRadius: 8, border: 'none', background: running ? '#ef4444' : '#16a34a', color: '#fff', fontWeight: 700, cursor: 'pointer', fontSize: 12 }}>
                {running ? '⏸ Pause' : '▶ Play'}
              </button>
            </div>
            <div style={{ background: '#f0fdf4', borderRadius: 8, padding: 12 }}>
              <div style={{ fontSize: 12, color: '#4b7c5b', marginBottom: 4 }}>Step {step + 1}/4: <strong>{STEPS[step].title}</strong></div>
              <p style={{ fontSize: 12, color: '#374151', margin: 0, lineHeight: 1.5 }}>{STEPS[step].desc}</p>
            </div>
            <div style={{ display: 'flex', gap: 6, marginTop: 10 }}>
              {STEPS.map((_, i) => (
                <div key={i} onClick={() => setStep(i)} style={{ flex: 1, height: 6, borderRadius: 3, background: i === step ? '#16a34a' : '#e2e8f0', cursor: 'pointer', transition: 'background 0.3s' }} />
              ))}
            </div>
          </div>

          {/* Equation */}
          <div style={{ background: 'linear-gradient(135deg,#14532d,#166534)', borderRadius: 12, padding: 14, color: '#fff', textAlign: 'center' }}>
            <div style={{ fontSize: 12, opacity: 0.8, marginBottom: 4 }}>Overall Reaction</div>
            <div style={{ fontSize: 13, fontWeight: 700 }}>6CO₂ + 6H₂O + Light → C₆H₁₂O₆ + 6O₂</div>
          </div>
        </div>
      </div>
    </div>
  );
}
