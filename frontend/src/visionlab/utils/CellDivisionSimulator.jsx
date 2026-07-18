import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

const PHASES = ['Interphase', 'Prophase', 'Metaphase', 'Anaphase', 'Telophase', 'Cytokinesis'];
const PHASE_DESCS = {
  Interphase:   'Cell grows and DNA is replicated. The nucleus is intact and chromosomes are not visible.',
  Prophase:     'Chromosomes condense and become visible. The nuclear envelope begins to break down. Spindle fibers form.',
  Metaphase:    'Chromosomes align at the cell\'s equatorial plane (metaphase plate). Spindle fibers attach to centromeres.',
  Anaphase:     'Sister chromatids are pulled apart to opposite poles by shortening spindle fibers.',
  Telophase:    'Nuclear envelopes re-form around each set of chromosomes. Chromosomes begin to decondense.',
  Cytokinesis:  'The cytoplasm divides, producing two identical daughter cells, each with a complete set of chromosomes.',
};
const PHASE_COLORS = { Interphase: '#6366f1', Prophase: '#8b5cf6', Metaphase: '#ec4899', Anaphase: '#f59e0b', Telophase: '#10b981', Cytokinesis: '#3b82f6' };

function CellCanvas({ phase }) {
  const canvasRef = useRef(null);
  const animRef = useRef(null);
  const t = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    const cx = W / 2, cy = H / 2;

    function drawCell() {
      ctx.clearRect(0, 0, W, H);
      const pulse = Math.sin(t.current * 0.05) * 3;

      if (phase === 'Cytokinesis') {
        // Two daughter cells forming
        const sep = 50 + t.current % 60;
        [-1, 1].forEach(side => {
          ctx.beginPath();
          ctx.ellipse(cx + side * sep * 0.6, cy, 55 - sep * 0.2, 50, 0, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(147,197,253,0.25)';
          ctx.fill();
          ctx.strokeStyle = '#3b82f6'; ctx.lineWidth = 2; ctx.stroke();
          // Nucleus
          ctx.beginPath(); ctx.arc(cx + side * sep * 0.6, cy, 16, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(99,102,241,0.4)'; ctx.fill();
        });
      } else {
        // Main cell outline
        ctx.beginPath();
        ctx.ellipse(cx, cy, 90 + pulse, 80 + pulse, 0, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(147,197,253,0.2)';
        ctx.fill();
        ctx.strokeStyle = '#60a5fa'; ctx.lineWidth = 2.5; ctx.stroke();

        // Nucleus (shown in Interphase, fading in Prophase)
        if (phase === 'Interphase' || phase === 'Prophase') {
          ctx.beginPath(); ctx.arc(cx, cy, 30, 0, Math.PI * 2);
          ctx.fillStyle = phase === 'Interphase' ? 'rgba(99,102,241,0.4)' : 'rgba(99,102,241,0.15)';
          ctx.fill();
          ctx.strokeStyle = '#818cf8'; ctx.lineWidth = 1.5; ctx.stroke();
        }

        // Chromosomes
        const numChrom = phase === 'Interphase' ? 0 : phase === 'Anaphase' ? 8 : 4;
        const spread = phase === 'Anaphase' ? 1 : 0;
        for (let i = 0; i < numChrom; i++) {
          const angle = (i / numChrom) * Math.PI * 2;
          const dist = phase === 'Metaphase' ? 0 : (30 + spread * 30 * (i < numChrom / 2 ? -1 : 1));
          const x = cx + Math.cos(angle) * 28 + (i < numChrom / 2 ? -dist * spread : dist * spread);
          const y = cy + Math.sin(angle) * 18;
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(angle + t.current * 0.01);
          ctx.beginPath();
          ctx.roundRect(-5, -14, 10, 28, 4);
          ctx.fillStyle = PHASE_COLORS[phase] + 'cc';
          ctx.fill();
          ctx.restore();
        }

        // Spindle fibers in Metaphase/Anaphase
        if (phase === 'Metaphase' || phase === 'Anaphase') {
          for (let i = -3; i <= 3; i++) {
            ctx.beginPath(); ctx.moveTo(cx + i * 14, cy - 80); ctx.lineTo(cx + i * 14, cy + 80);
            ctx.strokeStyle = 'rgba(251,191,36,0.35)'; ctx.lineWidth = 1; ctx.setLineDash([4, 4]); ctx.stroke(); ctx.setLineDash([]);
          }
        }
      }
      t.current++;
      animRef.current = requestAnimationFrame(drawCell);
    }
    t.current = 0;
    animRef.current = requestAnimationFrame(drawCell);
    return () => cancelAnimationFrame(animRef.current);
  }, [phase]);

  return <canvas ref={canvasRef} width={300} height={260} style={{ width: '100%', borderRadius: 12, border: `2px solid ${PHASE_COLORS[phase]}44` }} />;
}

export default function CellDivisionSimulator() {
  const navigate = useNavigate();
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [auto, setAuto] = useState(false);
  const phase = PHASES[phaseIdx];

  useEffect(() => {
    if (!auto) return;
    const id = setInterval(() => setPhaseIdx(i => (i + 1) % PHASES.length), 2500);
    return () => clearInterval(id);
  }, [auto]);

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg,#f5f3ff,#ede9fe)', padding: '24px 16px', fontFamily: 'Inter,sans-serif' }}>
      <button onClick={() => navigate('/chemistry')} style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'none', border: 'none', color: '#7c3aed', fontWeight: 600, cursor: 'pointer', marginBottom: 20, fontSize: 15 }}>← Back</button>
      <h1 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#4c1d95', marginBottom: 6 }}>🔬 Cell Division (Mitosis) Simulator</h1>
      <p style={{ color: '#6d28d9', marginBottom: 24 }}>Observe each phase of mitosis through interactive animations.</p>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, maxWidth: 860 }}>
        <div style={{ background: '#fff', borderRadius: 16, padding: 18, boxShadow: '0 4px 20px rgba(0,0,0,0.07)' }}>
          <CellCanvas phase={phase} />
          <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 14 }}>
            <button onClick={() => setPhaseIdx(i => (i - 1 + PHASES.length) % PHASES.length)} style={navBtn}>◀ Prev</button>
            <button onClick={() => setAuto(a => !a)} style={{ ...navBtn, background: auto ? '#ef4444' : PHASE_COLORS[phase], color: '#fff' }}>{auto ? '⏸ Pause' : '▶ Auto'}</button>
            <button onClick={() => setPhaseIdx(i => (i + 1) % PHASES.length)} style={navBtn}>Next ▶</button>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {/* Phase indicator */}
          <div style={{ background: '#fff', borderRadius: 14, padding: 18, boxShadow: '0 2px 8px rgba(0,0,0,0.06)', borderLeft: `4px solid ${PHASE_COLORS[phase]}` }}>
            <div style={{ fontSize: 12, color: '#94a3b8', marginBottom: 4 }}>Current Phase</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 800, color: PHASE_COLORS[phase] }}>{phase}</div>
            <p style={{ fontSize: 13, color: '#475569', marginTop: 8, lineHeight: 1.6 }}>{PHASE_DESCS[phase]}</p>
          </div>

          {/* Phase list */}
          <div style={{ background: '#fff', borderRadius: 14, padding: 16, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
            <div style={{ fontWeight: 700, fontSize: 13, color: '#4c1d95', marginBottom: 10 }}>All Phases</div>
            {PHASES.map((p, i) => (
              <div key={p} onClick={() => { setPhaseIdx(i); setAuto(false); }}
                style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px', borderRadius: 8, marginBottom: 4,
                  background: i === phaseIdx ? `${PHASE_COLORS[p]}15` : 'transparent',
                  border: `1px solid ${i === phaseIdx ? PHASE_COLORS[p] + '50' : 'transparent'}`,
                  cursor: 'pointer', transition: 'all 0.2s' }}>
                <div style={{ width: 10, height: 10, borderRadius: '50%', background: PHASE_COLORS[p], flexShrink: 0 }} />
                <span style={{ fontSize: 13, fontWeight: i === phaseIdx ? 700 : 500, color: i === phaseIdx ? PHASE_COLORS[p] : '#475569' }}>{p}</span>
              </div>
            ))}
          </div>

          {/* Equation */}
          <div style={{ background: 'linear-gradient(135deg,#4c1d95,#6d28d9)', borderRadius: 12, padding: 14, color: '#fff', textAlign: 'center' }}>
            <div style={{ fontSize: 11, opacity: 0.8 }}>Result</div>
            <div style={{ fontSize: 13, fontWeight: 700, marginTop: 4 }}>1 Parent Cell → 2 Identical Daughter Cells (2n)</div>
          </div>
        </div>
      </div>
    </div>
  );
}
const navBtn = { padding: '8px 14px', borderRadius: 8, border: '1px solid #e2e8f0', background: '#f8fafc', color: '#475569', fontWeight: 600, cursor: 'pointer', fontSize: 13 };
