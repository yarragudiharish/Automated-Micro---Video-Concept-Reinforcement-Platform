import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const g = 9.8; // m/s²

export default function ProjectileMotion() {
  const navigate = useNavigate();
  const canvasRef = useRef(null);
  const [angle, setAngle]     = useState(45);
  const [speed, setSpeed]     = useState(20);
  const [launched, setLaunched] = useState(false);
  const [stats, setStats]     = useState(null);
  const trajRef = useRef([]);
  const ballRef = useRef({ x: 0, y: 0, t: 0, done: false });
  const animRef = useRef(null);

  const SCALE = 8;
  const OX = 50, OY = 280;

  // Precompute trajectory
  const computeTraj = () => {
    const rad = (angle * Math.PI) / 180;
    const vx = speed * Math.cos(rad);
    const vy = speed * Math.sin(rad);
    const T = (2 * vy) / g;
    const R = vx * T;
    const H = (vy * vy) / (2 * g);
    const pts = [];
    for (let ti = 0; ti <= T; ti += 0.05) {
      const x = vx * ti;
      const y = vy * ti - 0.5 * g * ti * ti;
      pts.push({ x, y, t: ti });
    }
    return { pts, T, R, H, vx, vy };
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    const { pts } = computeTraj();

    // Draw static scene
    const drawScene = (ballX, ballY, curPts) => {
      ctx.clearRect(0, 0, W, H);

      // Sky gradient
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#bfdbfe'); sky.addColorStop(1, '#dbeafe');
      ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);

      // Ground
      ctx.fillStyle = '#86efac'; ctx.fillRect(0, OY + 2, W, H - OY - 2);
      ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, OY + 2); ctx.lineTo(W, OY + 2); ctx.stroke();

      // Grid
      ctx.setLineDash([3, 6]); ctx.strokeStyle = 'rgba(0,0,0,0.08)'; ctx.lineWidth = 1;
      for (let x = OX; x < W; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, OY + 2); ctx.stroke(); }
      for (let y = 40; y < OY; y += 40) { ctx.beginPath(); ctx.moveTo(OX, y); ctx.lineTo(W, y); ctx.stroke(); }
      ctx.setLineDash([]);

      // Trajectory path
      if (curPts.length > 1) {
        ctx.beginPath(); ctx.moveTo(OX + curPts[0].x * SCALE, OY - curPts[0].y * SCALE);
        curPts.forEach(p => ctx.lineTo(OX + p.x * SCALE, OY - p.y * SCALE));
        ctx.strokeStyle = 'rgba(239,68,68,0.5)'; ctx.lineWidth = 2; ctx.setLineDash([5, 5]); ctx.stroke(); ctx.setLineDash([]);
      }

      // Axes
      ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(OX, 10); ctx.lineTo(OX, OY + 2); ctx.stroke(); // Y
      ctx.beginPath(); ctx.moveTo(OX, OY + 2); ctx.lineTo(W - 10, OY + 2); ctx.stroke(); // X
      ctx.fillStyle = '#1e293b'; ctx.font = '11px sans-serif';
      ctx.fillText('Y (m)', OX - 10, 15); ctx.fillText('X (m)', W - 30, OY + 18);

      // Launch angle indicator
      const rad = (angle * Math.PI) / 180;
      ctx.beginPath(); ctx.moveTo(OX, OY);
      ctx.lineTo(OX + 40 * Math.cos(rad), OY - 40 * Math.sin(rad));
      ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 2; ctx.stroke();

      // Ball
      if (ballX !== null) {
        ctx.beginPath(); ctx.arc(OX + ballX * SCALE, OY - ballY * SCALE, 9, 0, Math.PI * 2);
        const ballGrad = ctx.createRadialGradient(OX + ballX * SCALE - 3, OY - ballY * SCALE - 3, 1, OX + ballX * SCALE, OY - ballY * SCALE, 9);
        ballGrad.addColorStop(0, '#fbbf24'); ballGrad.addColorStop(1, '#d97706');
        ctx.fillStyle = ballGrad; ctx.fill();
        ctx.strokeStyle = '#92400e'; ctx.lineWidth = 1; ctx.stroke();
      }
    };

    if (!launched) {
      drawScene(0, 0, []);
      return;
    }

    const { pts: allPts, T } = computeTraj();
    let idx = 0;
    const step = () => {
      if (idx >= allPts.length) {
        drawScene(allPts[allPts.length - 1].x, 0, allPts);
        return;
      }
      const p = allPts[idx];
      drawScene(p.x, Math.max(0, p.y), allPts.slice(0, idx + 1));
      idx++;
      animRef.current = requestAnimationFrame(step);
    };
    cancelAnimationFrame(animRef.current);
    idx = 0;
    animRef.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(animRef.current);
  }, [launched, angle, speed]);

  const launch = () => {
    const { T, R, H } = computeTraj();
    setStats({ range: R.toFixed(1), height: H.toFixed(1), time: T.toFixed(2) });
    setLaunched(true);
    setTimeout(() => setLaunched(false), (computeTraj().T * 1000) / 0.05 * 16 + 500);
  };

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg,#eff6ff,#dbeafe)', padding: '24px 16px', fontFamily: 'Inter,sans-serif' }}>
      <button onClick={() => navigate('/physics')} style={{ background: 'none', border: 'none', color: '#2563eb', fontWeight: 600, cursor: 'pointer', marginBottom: 20, fontSize: 15 }}>← Back to Physics</button>
      <h1 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#1e3a8a', marginBottom: 6 }}>🚀 Projectile Motion Simulator</h1>
      <p style={{ color: '#3b82f6', marginBottom: 24 }}>Adjust angle and speed to observe the trajectory. Equations: x = v·cos(θ)·t, y = v·sin(θ)·t - ½g·t²</p>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 24, maxWidth: 900 }}>
        <div style={{ background: '#fff', borderRadius: 16, padding: 16, boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}>
          <canvas ref={canvasRef} width={540} height={300} style={{ width: '100%', borderRadius: 10, border: '2px solid #bfdbfe' }} />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {[
            { label: '📐 Launch Angle', val: angle, set: setAngle, min: 5, max: 85, unit: '°', color: '#f59e0b' },
            { label: '⚡ Initial Speed', val: speed, set: setSpeed, min: 5, max: 40, unit: ' m/s', color: '#3b82f6' },
          ].map(c => (
            <div key={c.label} style={{ background: '#fff', borderRadius: 12, padding: 16, boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <span style={{ fontWeight: 600, fontSize: 13, color: '#1e293b' }}>{c.label}</span>
                <span style={{ fontWeight: 700, color: c.color }}>{c.val}{c.unit}</span>
              </div>
              <input type="range" min={c.min} max={c.max} value={c.val} onChange={e => { c.set(+e.target.value); setLaunched(false); }}
                style={{ width: '100%', accentColor: c.color }} />
            </div>
          ))}

          <button onClick={launch} disabled={launched}
            style={{ padding: '12px', borderRadius: 12, border: 'none', background: launched ? '#94a3b8' : 'linear-gradient(135deg,#2563eb,#1d4ed8)', color: '#fff', fontWeight: 700, fontSize: 15, cursor: launched ? 'not-allowed' : 'pointer', boxShadow: '0 4px 12px rgba(37,99,235,0.3)' }}>
            {launched ? '🚀 In Flight...' : '🚀 Launch!'}
          </button>

          {stats && (
            <div style={{ background: '#fff', borderRadius: 12, padding: 16, boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
              <div style={{ fontWeight: 700, fontSize: 13, color: '#1e3a8a', marginBottom: 10 }}>📊 Results</div>
              {[
                { label: 'Max Range', val: `${stats.range} m`, color: '#2563eb' },
                { label: 'Max Height', val: `${stats.height} m`, color: '#10b981' },
                { label: 'Time of Flight', val: `${stats.time} s`, color: '#f59e0b' },
              ].map(s => (
                <div key={s.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid #f1f5f9' }}>
                  <span style={{ fontSize: 13, color: '#475569' }}>{s.label}</span>
                  <span style={{ fontWeight: 700, color: s.color }}>{s.val}</span>
                </div>
              ))}
            </div>
          )}

          <div style={{ background: 'linear-gradient(135deg,#1e3a8a,#2563eb)', borderRadius: 12, padding: 14, color: '#fff' }}>
            <div style={{ fontSize: 11, opacity: 0.8, marginBottom: 4 }}>Key Equations</div>
            <div style={{ fontSize: 12, lineHeight: 1.8 }}>
              R = v²·sin(2θ) / g<br />
              H = v²·sin²(θ) / 2g<br />
              T = 2v·sin(θ) / g
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
