import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

const ORGANS = [
  { id: 'mouth',     label: '👄 Mouth',          x: 155, y: 30,  color: '#f59e0b', desc: 'Mechanical & chemical digestion begins. Salivary amylase breaks down starch. Teeth grind food into bolus.' },
  { id: 'esophagus', label: '🔴 Esophagus',      x: 155, y: 90,  color: '#ef4444', desc: 'Muscular tube that carries food via peristalsis from mouth to stomach (≈25 cm long).' },
  { id: 'stomach',   label: '🟠 Stomach',         x: 135, y: 155, color: '#f97316', desc: 'Churns food with HCl (pH 1.5–3.5) and pepsin. Converts food into semi-liquid chyme.' },
  { id: 'small',     label: '🟢 Small Intestine', x: 155, y: 245, color: '#10b981', desc: '~6 m long; site of most digestion and absorption. Villi & microvilli increase surface area. Pancreatic juice & bile act here.' },
  { id: 'large',     label: '🔵 Large Intestine', x: 85,  y: 300, color: '#3b82f6', desc: '~1.5 m long; absorbs water and electrolytes. Forms and stores feces before excretion.' },
  { id: 'liver',     label: '🟤 Liver',            x: 100, y: 140, color: '#92400e', desc: 'Produces bile which emulsifies fats. Also detoxifies blood and regulates glucose levels.' },
  { id: 'pancreas',  label: '🟡 Pancreas',         x: 195, y: 180, color: '#ca8a04', desc: 'Produces pancreatic juice containing amylase, lipase, and proteases. Also secretes insulin & glucagon.' },
];

export default function DigestiveSystemSimulator() {
  const navigate = useNavigate();
  const [active, setActive] = useState(null);
  const [foodPos, setFoodPos] = useState(null);
  const [animating, setAnimating] = useState(false);
  const canvasRef = useRef(null);
  const animRef = useRef(null);
  const t = useRef(0);

  const organ = ORGANS.find(o => o.id === active);

  // Draw the digestive system diagram on canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;

    function draw() {
      ctx.clearRect(0, 0, W, H);

      // Body silhouette
      ctx.beginPath();
      ctx.ellipse(155, 310, 110, 150, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(254,242,232,0.5)'; ctx.fill();
      ctx.strokeStyle = '#fcd9bd'; ctx.lineWidth = 1.5; ctx.stroke();

      // Esophagus line
      ctx.beginPath(); ctx.moveTo(155, 55); ctx.lineTo(155, 120);
      ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.stroke();

      // Stomach
      ctx.beginPath();
      ctx.ellipse(135, 160, 40, 35, -0.3, 0, Math.PI * 2);
      ctx.fillStyle = active === 'stomach' ? '#fed7aa' : '#fff7ed';
      ctx.fill(); ctx.strokeStyle = '#f97316'; ctx.lineWidth = 2; ctx.stroke();

      // Small intestine (coil)
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const dir = i % 2 === 0 ? 1 : -1;
        ctx.ellipse(155, 250 + i * 18, 50, 12, 0, dir < 0 ? Math.PI : 0, dir < 0 ? 0 : Math.PI);
      }
      ctx.strokeStyle = '#10b981'; ctx.lineWidth = 5; ctx.lineJoin = 'round'; ctx.stroke();

      // Large intestine (frame)
      ctx.beginPath();
      ctx.moveTo(85, 310); ctx.lineTo(85, 260); ctx.lineTo(225, 260); ctx.lineTo(225, 340); ctx.lineTo(160, 340);
      ctx.strokeStyle = '#3b82f6'; ctx.lineWidth = 8; ctx.lineJoin = 'round'; ctx.stroke();

      // Liver
      ctx.beginPath(); ctx.ellipse(105, 145, 35, 22, 0.4, 0, Math.PI * 2);
      ctx.fillStyle = active === 'liver' ? '#fde68a' : '#fef3c7';
      ctx.fill(); ctx.strokeStyle = '#92400e'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = '#92400e'; ctx.font = '10px sans-serif'; ctx.fillText('Liver', 88, 148);

      // Pancreas
      ctx.beginPath(); ctx.ellipse(198, 182, 28, 12, -0.5, 0, Math.PI * 2);
      ctx.fillStyle = active === 'pancreas' ? '#fde68a' : '#fef9c3';
      ctx.fill(); ctx.strokeStyle = '#ca8a04'; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = '#ca8a04'; ctx.font = '9px sans-serif'; ctx.fillText('Pancreas', 178, 185);

      // Mouth
      ctx.beginPath(); ctx.arc(155, 30, 18, 0, Math.PI * 2);
      ctx.fillStyle = active === 'mouth' ? '#fed7aa' : '#fff7ed';
      ctx.fill(); ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#92400e'; ctx.font = 'bold 11px sans-serif'; ctx.fillText('👄', 146, 34);

      // Food particle animation
      if (animating && foodPos !== null) {
        ctx.beginPath(); ctx.arc(155, foodPos, 8, 0, Math.PI * 2);
        ctx.fillStyle = `hsl(${(t.current * 5) % 360},80%,60%)`;
        ctx.fill();
        ctx.fillStyle = '#fff'; ctx.font = '9px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('🍎', 155, foodPos + 4); ctx.textAlign = 'left';
      }

      // Organ highlight dots
      ORGANS.forEach(o => {
        ctx.beginPath(); ctx.arc(o.x, o.y, active === o.id ? 10 : 7, 0, Math.PI * 2);
        ctx.fillStyle = o.color + (active === o.id ? 'ff' : '60');
        ctx.fill();
        const pulse = Math.sin(t.current * 0.08 + ORGANS.indexOf(o)) * 1.5;
        if (active === o.id) {
          ctx.beginPath(); ctx.arc(o.x, o.y, 14 + pulse, 0, Math.PI * 2);
          ctx.strokeStyle = o.color; ctx.lineWidth = 2; ctx.globalAlpha = 0.5; ctx.stroke(); ctx.globalAlpha = 1;
        }
      });

      t.current++;
      animRef.current = requestAnimationFrame(draw);
    }
    animRef.current = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animRef.current);
  }, [active, animating, foodPos]);

  const startJourney = () => {
    setAnimating(true);
    let pos = 30;
    const target = 360;
    const step = () => {
      setFoodPos(pos);
      pos += 1.5;
      if (pos < target) requestAnimationFrame(step);
      else { setAnimating(false); setFoodPos(null); }
    };
    requestAnimationFrame(step);
  };

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg,#fff7ed,#fed7aa33)', padding: '24px 16px', fontFamily: 'Inter,sans-serif' }}>
      <button onClick={() => navigate('/chemistry')} style={{ background: 'none', border: 'none', color: '#ea580c', fontWeight: 600, cursor: 'pointer', marginBottom: 20, fontSize: 15 }}>← Back</button>
      <h1 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#9a3412', marginBottom: 6 }}>🫀 Human Digestive System</h1>
      <p style={{ color: '#c2410c', marginBottom: 24 }}>Click any organ to explore its role in digestion.</p>

      <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: 24, maxWidth: 860 }}>
        <div style={{ background: '#fff', borderRadius: 16, padding: 16, boxShadow: '0 4px 20px rgba(0,0,0,0.08)', position: 'relative' }}>
          <canvas ref={canvasRef} width={310} height={400} style={{ width: '100%', cursor: 'pointer', borderRadius: 10, border: '2px solid #fed7aa' }}
            onClick={e => {
              const rect = e.target.getBoundingClientRect();
              const sx = (e.clientX - rect.left) * (310 / rect.width);
              const sy = (e.clientY - rect.top) * (400 / rect.height);
              const hit = ORGANS.find(o => Math.hypot(o.x - sx, o.y - sy) < 22);
              if (hit) setActive(a => a === hit.id ? null : hit.id);
            }} />
          <button onClick={startJourney} disabled={animating}
            style={{ width: '100%', marginTop: 12, padding: '10px', borderRadius: 10, border: 'none', background: animating ? '#94a3b8' : 'linear-gradient(135deg,#f97316,#ea580c)', color: '#fff', fontWeight: 700, cursor: animating ? 'not-allowed' : 'pointer' }}>
            {animating ? '🍎 Travelling...' : '▶ Trace Food Journey'}
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {organ ? (
            <div style={{ background: '#fff', borderRadius: 14, padding: 20, boxShadow: '0 2px 8px rgba(0,0,0,0.06)', borderLeft: `4px solid ${organ.color}` }}>
              <div style={{ fontSize: '1.3rem', fontWeight: 800, color: organ.color, marginBottom: 8 }}>{organ.label}</div>
              <p style={{ fontSize: 14, color: '#374151', lineHeight: 1.7 }}>{organ.desc}</p>
            </div>
          ) : (
            <div style={{ background: '#fff7ed', borderRadius: 14, padding: 20, textAlign: 'center', color: '#c2410c' }}>
              <div style={{ fontSize: '3rem' }}>👇</div>
              <p>Click any highlighted organ on the diagram to explore its function.</p>
            </div>
          )}

          {/* Organ list */}
          <div style={{ background: '#fff', borderRadius: 14, padding: 16, boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
            <div style={{ fontWeight: 700, fontSize: 13, color: '#9a3412', marginBottom: 10 }}>Digestive Organs</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              {ORGANS.map(o => (
                <button key={o.id} onClick={() => setActive(a => a === o.id ? null : o.id)}
                  style={{ padding: '8px 12px', borderRadius: 8, border: `1px solid ${o.color}40`, background: active === o.id ? `${o.color}15` : '#f8fafc',
                    color: active === o.id ? o.color : '#475569', fontWeight: active === o.id ? 700 : 500, cursor: 'pointer', fontSize: 12, textAlign: 'left' }}>
                  {o.label}
                </button>
              ))}
            </div>
          </div>

          <div style={{ background: 'linear-gradient(135deg,#9a3412,#c2410c)', borderRadius: 12, padding: 14, color: '#fff' }}>
            <div style={{ fontSize: 12, opacity: 0.8, marginBottom: 4 }}>Digestion Summary</div>
            <div style={{ fontSize: 12, lineHeight: 1.6 }}>Mouth → Esophagus → Stomach → Small Intestine → Large Intestine → Rectum → Anus</div>
            <div style={{ fontSize: 11, opacity: 0.7, marginTop: 6 }}>Total length of digestive tract: ~9 metres</div>
          </div>
        </div>
      </div>
    </div>
  );
}
