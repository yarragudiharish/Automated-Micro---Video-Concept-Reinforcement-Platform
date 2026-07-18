import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

const FUELS = [
  { name: 'Methane (CH₄)',  formula: 'CH₄ + 2O₂ → CO₂ + 2H₂O', tempMax: 1950, color: '#f97316', byproducts: ['CO₂','H₂O'] },
  { name: 'Ethanol (C₂H₅OH)', formula: 'C₂H₅OH + 3O₂ → 2CO₂ + 3H₂O', tempMax: 1920, color: '#6366f1', byproducts: ['CO₂','H₂O'] },
  { name: 'Propane (C₃H₈)', formula: 'C₃H₈ + 5O₂ → 3CO₂ + 4H₂O', tempMax: 2000, color: '#ec4899', byproducts: ['CO₂','H₂O','Soot'] },
  { name: 'Carbon (C)',     formula: 'C + O₂ → CO₂', tempMax: 3500, color: '#475569', byproducts: ['CO₂'] },
];

export default function CombustionReaction() {
  const navigate = useNavigate();
  const canvasRef = useRef(null);
  const animRef   = useRef(null);
  const t         = useRef(0);
  const [fuel, setFuel]       = useState(0);
  const [oxygen, setOxygen]   = useState(60);
  const [ignited, setIgnited] = useState(false);
  const [temp, setTemp]       = useState(25);
  const particles = useRef([]);

  const fuelInfo = FUELS[fuel];
  const burnRate = ignited ? (oxygen / 100) * 1.2 : 0;

  // Particle spawner
  useEffect(() => {
    if (!ignited) { particles.current = []; return; }
    const id = setInterval(() => {
      particles.current.push({
        x: 180 + (Math.random() - 0.5) * 40,
        y: 220,
        vx: (Math.random() - 0.5) * 1.5,
        vy: -(1 + Math.random() * 2),
        life: 1,
        type: Math.random() > 0.5 ? 'flame' : 'smoke',
        size: 8 + Math.random() * 12,
      });
      if (particles.current.length > 60) particles.current.shift();
    }, 40);
    return () => clearInterval(id);
  }, [ignited]);

  // Temperature simulation
  useEffect(() => {
    if (ignited) {
      const id = setInterval(() => setTemp(prev => Math.min(fuelInfo.tempMax * (oxygen / 100), prev + 40)), 100);
      return () => clearInterval(id);
    } else {
      const id = setInterval(() => setTemp(prev => Math.max(25, prev - 30)), 120);
      return () => clearInterval(id);
    }
  }, [ignited, oxygen, fuel]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;

    function draw() {
      ctx.clearRect(0, 0, W, H);

      // Lab background
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#1e293b'); bg.addColorStop(1, '#0f172a');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

      // Beaker / burner base
      ctx.beginPath();
      ctx.moveTo(140, 240); ctx.lineTo(130, 280); ctx.lineTo(230, 280); ctx.lineTo(220, 240); ctx.closePath();
      ctx.fillStyle = '#94a3b8'; ctx.fill();
      ctx.beginPath(); ctx.ellipse(180, 240, 42, 10, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#cbd5e1'; ctx.fill();

      // Particles (flame + smoke)
      particles.current = particles.current.filter(p => p.life > 0);
      particles.current.forEach(p => {
        p.x += p.vx; p.y += p.vy; p.life -= 0.025;
        if (p.type === 'flame') {
          const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
          grad.addColorStop(0, `rgba(255,255,100,${p.life})`);
          grad.addColorStop(0.5, `rgba(255,100,0,${p.life * 0.8})`);
          grad.addColorStop(1, `rgba(255,0,0,0)`);
          ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fillStyle = grad; ctx.fill();
        } else {
          ctx.beginPath(); ctx.arc(p.x, p.y, p.size * 0.8, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(100,100,100,${p.life * 0.4})`; ctx.fill();
        }
      });

      // Temperature gauge
      const tPct = Math.min(1, temp / fuelInfo.tempMax);
      const gaugeH = 160;
      ctx.fillStyle = '#1e293b'; ctx.fillRect(W - 46, 40, 28, gaugeH + 20);
      ctx.fillStyle = '#334155'; ctx.fillRect(W - 40, 46, 16, gaugeH);
      const fillH = gaugeH * tPct;
      const tColor = temp < 500 ? '#3b82f6' : temp < 1500 ? '#f59e0b' : '#ef4444';
      ctx.fillStyle = tColor; ctx.fillRect(W - 40, 46 + gaugeH - fillH, 16, fillH);
      ctx.fillStyle = '#f1f5f9'; ctx.font = '10px sans-serif';
      ctx.fillText(`${Math.round(temp)}°C`, W - 48, gaugeH + 75);
      ctx.fillText('TEMP', W - 44, 36);

      // CO₂ + H₂O labels floating up
      if (ignited && t.current % 40 < 20) {
        fuelInfo.byproducts.forEach((bp, i) => {
          const bx = 80 + i * 70, by = 180 - (t.current % 40) * 2;
          ctx.fillStyle = `rgba(167,243,208,${1 - (t.current % 40) / 40})`;
          ctx.font = 'bold 11px sans-serif'; ctx.fillText(bp, bx, by);
        });
      }

      // O₂ label
      ctx.fillStyle = '#93c5fd'; ctx.font = '12px sans-serif';
      ctx.fillText(`O₂: ${oxygen}%`, 10, H - 10);

      t.current++;
      animRef.current = requestAnimationFrame(draw);
    }
    animRef.current = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animRef.current);
  }, [ignited, oxygen, fuel, temp]);

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg,#1e293b,#0f172a)', padding: '24px 16px', fontFamily: 'Inter,sans-serif', color: '#f1f5f9' }}>
      <button onClick={() => navigate('/chemistry')} style={{ background: 'none', border: 'none', color: '#f97316', fontWeight: 600, cursor: 'pointer', marginBottom: 20, fontSize: 15 }}>← Back</button>
      <h1 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#fed7aa', marginBottom: 6 }}>🔥 Combustion Reaction Simulator</h1>
      <p style={{ color: '#94a3b8', marginBottom: 24 }}>Select a fuel, set oxygen level, and ignite to observe the combustion reaction.</p>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 24, maxWidth: 900 }}>
        <div style={{ background: '#0f172a', borderRadius: 16, padding: 16, boxShadow: '0 4px 24px rgba(0,0,0,0.4)', border: '1px solid #334155' }}>
          <canvas ref={canvasRef} width={500} height={300} style={{ width: '100%', borderRadius: 10 }} />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Fuel selector */}
          <div style={{ background: '#1e293b', borderRadius: 12, padding: 16, border: '1px solid #334155' }}>
            <div style={{ fontWeight: 700, fontSize: 13, color: '#f1f5f9', marginBottom: 10 }}>⛽ Select Fuel</div>
            {FUELS.map((f, i) => (
              <button key={f.name} onClick={() => { setFuel(i); setIgnited(false); setTemp(25); }}
                style={{ display: 'block', width: '100%', padding: '8px 12px', marginBottom: 6, borderRadius: 8,
                  border: `1px solid ${i === fuel ? f.color : '#334155'}`,
                  background: i === fuel ? `${f.color}20` : 'transparent',
                  color: i === fuel ? f.color : '#94a3b8', fontWeight: i === fuel ? 700 : 500,
                  cursor: 'pointer', textAlign: 'left', fontSize: 12 }}>
                {f.name}
              </button>
            ))}
          </div>

          {/* O₂ slider */}
          <div style={{ background: '#1e293b', borderRadius: 12, padding: 16, border: '1px solid #334155' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <span style={{ fontWeight: 600, fontSize: 13 }}>💨 Oxygen Level</span>
              <span style={{ fontWeight: 700, color: '#93c5fd' }}>{oxygen}%</span>
            </div>
            <input type="range" min={10} max={100} value={oxygen} onChange={e => setOxygen(+e.target.value)} style={{ width: '100%', accentColor: '#3b82f6' }} />
          </div>

          {/* Ignite button */}
          <button onClick={() => setIgnited(i => !i)}
            style={{ padding: 12, borderRadius: 12, border: 'none', fontWeight: 700, fontSize: 15, cursor: 'pointer',
              background: ignited ? '#dc2626' : 'linear-gradient(135deg,#f97316,#ea580c)',
              color: '#fff', boxShadow: ignited ? 'none' : '0 4px 16px rgba(249,115,22,0.4)' }}>
            {ignited ? '🛑 Extinguish' : '🔥 Ignite!'}
          </button>

          {/* Equation */}
          <div style={{ background: '#1e293b', borderRadius: 12, padding: 14, border: `1px solid ${fuelInfo.color}40` }}>
            <div style={{ fontSize: 11, color: '#64748b', marginBottom: 6 }}>Balanced Equation</div>
            <div style={{ fontSize: 13, fontWeight: 700, color: fuelInfo.color, lineHeight: 1.6 }}>{fuelInfo.formula}</div>
            <div style={{ marginTop: 8, fontSize: 11, color: '#94a3b8' }}>Max temp: {fuelInfo.tempMax}°C</div>
          </div>
        </div>
      </div>
    </div>
  );
}
