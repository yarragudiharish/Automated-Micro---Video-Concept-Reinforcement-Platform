import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

export default function ElectromagneticInduction() {
  const navigate = useNavigate();
  const canvasRef = useRef(null);
  const animRef   = useRef(null);
  const t         = useRef(0);
  const [speed, setSpeed]   = useState(50);
  const [turns, setTurns]   = useState(5);
  const [running, setRunning] = useState(true);

  // Compute EMF = N * dΦ/dt  (simplified: emf ~ N * speed * sin(ωt))
  const omega = (speed / 100) * 3;
  const emf = () => Math.round(turns * speed * 0.4 * Math.sin(omega * t.current * 0.04));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    const cx = W / 2, cy = H / 2;

    function draw() {
      ctx.clearRect(0, 0, W, H);

      // Background
      ctx.fillStyle = '#f8fafc'; ctx.fillRect(0, 0, W, H);

      // Magnet poles
      const magX = cx + Math.cos(t.current * omega * 0.04) * 80;
      const magY = cy;
      // N pole
      ctx.fillStyle = '#ef4444'; ctx.fillRect(magX - 30, magY - 20, 30, 40);
      ctx.fillStyle = '#fff'; ctx.font = 'bold 14px sans-serif'; ctx.fillText('N', magX - 20, magY + 5);
      // S pole
      ctx.fillStyle = '#3b82f6'; ctx.fillRect(magX, magY - 20, 30, 40);
      ctx.fillStyle = '#fff'; ctx.fillText('S', magX + 8, magY + 5);

      // Coil body (static)
      ctx.strokeStyle = '#92400e'; ctx.lineWidth = 3;
      for (let i = 0; i < turns; i++) {
        const yo = cy - 50 + i * (100 / turns);
        ctx.beginPath();
        ctx.ellipse(cx - 100, yo + 5, 14, 8, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath(); ctx.moveTo(cx - 114, yo + 5); ctx.lineTo(cx - 114, yo + 5 + 100 / turns);
        ctx.stroke();
        ctx.beginPath(); ctx.moveTo(cx - 86, yo + 5); ctx.lineTo(cx - 86, yo + 5 + 100 / turns);
        ctx.stroke();
      }
      ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(cx - 114, cy - 45); ctx.lineTo(cx - 130, cy - 45); ctx.lineTo(cx - 130, cy + 45); ctx.lineTo(cx - 114, cy + 45); ctx.stroke();

      // Field lines
      const currentEMF = emf();
      const fieldAlpha = Math.abs(currentEMF) / (turns * speed * 0.4 + 1);
      for (let fi = -3; fi <= 3; fi++) {
        ctx.beginPath(); ctx.moveTo(magX - 30, cy + fi * 14);
        ctx.bezierCurveTo(magX - 80, cy + fi * 12, cx - 60, cy + fi * 8, cx - 100, cy + fi * 6);
        ctx.strokeStyle = `rgba(59,130,246,${fieldAlpha * 0.6})`; ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 4]); ctx.stroke(); ctx.setLineDash([]);
      }

      // Galvanometer (circle with needle)
      const gx = W - 80, gy = cy;
      ctx.beginPath(); ctx.arc(gx, gy, 40, 0, Math.PI * 2);
      ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = '#334155'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#334155'; ctx.font = '10px sans-serif'; ctx.fillText('G', gx - 4, gy + 4);
      // Needle
      const needleAngle = -Math.PI / 2 + (currentEMF / (turns * speed * 0.4 + 0.01)) * (Math.PI / 2.5);
      ctx.save(); ctx.translate(gx, gy);
      ctx.beginPath(); ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(needleAngle) * 34, Math.sin(needleAngle) * 34);
      ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();

      // Wires from coil to galvanometer
      ctx.beginPath(); ctx.moveTo(cx - 130, cy - 45); ctx.lineTo(gx, cy - 45); ctx.lineTo(gx, gy - 40);
      ctx.strokeStyle = '#64748b'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx - 130, cy + 45); ctx.lineTo(gx, cy + 45); ctx.lineTo(gx, gy + 40);
      ctx.stroke();

      // EMF label
      ctx.fillStyle = currentEMF > 0 ? '#16a34a' : currentEMF < 0 ? '#dc2626' : '#94a3b8';
      ctx.font = 'bold 13px sans-serif';
      ctx.fillText(`EMF: ${currentEMF > 0 ? '+' : ''}${currentEMF} V`, 10, 20);
      ctx.fillStyle = '#475569'; ctx.font = '11px sans-serif';
      ctx.fillText(`Coils: ${turns}  |  Speed: ${speed}%`, 10, 36);

      if (running) t.current++;
      animRef.current = requestAnimationFrame(draw);
    }
    animRef.current = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animRef.current);
  }, [speed, turns, running]);

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg,#fdf4ff,#f3e8ff)', padding: '24px 16px', fontFamily: 'Inter,sans-serif' }}>
      <button onClick={() => navigate('/physics')} style={{ background: 'none', border: 'none', color: '#7c3aed', fontWeight: 600, cursor: 'pointer', marginBottom: 20, fontSize: 15 }}>← Back</button>
      <h1 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#4c1d95', marginBottom: 6 }}>🧲 Electromagnetic Induction</h1>
      <p style={{ color: '#6d28d9', marginBottom: 24 }}>Faraday's Law: EMF = −N·dΦ/dt. Move a magnet through a coil to generate current.</p>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: 24, maxWidth: 860 }}>
        <div style={{ background: '#fff', borderRadius: 16, padding: 16, boxShadow: '0 4px 20px rgba(0,0,0,0.07)' }}>
          <canvas ref={canvasRef} width={500} height={260} style={{ width: '100%', borderRadius: 10, border: '2px solid #e9d5ff' }} />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {[
            { label: '⚡ Magnet Speed', val: speed, set: setSpeed, min: 10, max: 100, unit: '%', color: '#ef4444' },
            { label: '🔄 Coil Turns (N)', val: turns, set: setTurns, min: 1, max: 15, unit: '', color: '#92400e' },
          ].map(c => (
            <div key={c.label} style={{ background: '#fff', borderRadius: 12, padding: 16, boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <span style={{ fontWeight: 600, fontSize: 13, color: '#1e293b' }}>{c.label}</span>
                <span style={{ fontWeight: 700, color: c.color }}>{c.val}{c.unit}</span>
              </div>
              <input type="range" min={c.min} max={c.max} value={c.val} onChange={e => c.set(+e.target.value)} style={{ width: '100%', accentColor: c.color }} />
            </div>
          ))}

          <button onClick={() => setRunning(r => !r)} style={{ padding: 12, borderRadius: 12, border: 'none', background: running ? '#ef4444' : '#7c3aed', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>
            {running ? '⏸ Pause' : '▶ Resume'}
          </button>

          <div style={{ background: 'linear-gradient(135deg,#4c1d95,#7c3aed)', borderRadius: 12, padding: 14, color: '#fff' }}>
            <div style={{ fontSize: 11, opacity: 0.8, marginBottom: 6 }}>Faraday's Laws</div>
            <div style={{ fontSize: 12, lineHeight: 1.8 }}>
              1. A changing magnetic flux induces an EMF in a conductor.<br />
              2. Magnitude: EMF = N × ΔΦ/Δt<br />
              3. Lenz's Law: Induced current opposes change.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
