import React, { useState, useEffect, useRef, useCallback } from "react";

const HelpVelocityOfPulse = () => {
  const canvasRef = useRef(null);
  const animFrameRef = useRef(null);
  const pulseRef = useRef(null);

  const [tension, setTension] = useState(10);   // Newtons
  const [mu, setMu] = useState(0.01);            // kg/m
  const [isAnimating, setIsAnimating] = useState(false);
  const [pulsePos, setPulsePos] = useState(-1);  // -1 = idle
  const [elapsedTime, setElapsedTime] = useState(0);
  const [startTime, setStartTime] = useState(null);
  const [completed, setCompleted] = useState(false);

  const CANVAS_W = 700;
  const CANVAS_H = 160;
  const STRING_Y = CANVAS_H / 2;
  const STRING_START = 60;
  const STRING_END = CANVAS_W - 60;
  const STRING_LEN_M = 2; // 2 meters (virtual)

  const velocity = Math.sqrt(tension / mu);

  const drawScene = useCallback((pxPos) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

    // Background grid
    ctx.strokeStyle = "#f0f0f0";
    ctx.lineWidth = 1;
    for (let x = STRING_START; x <= STRING_END; x += 40) {
      ctx.beginPath(); ctx.moveTo(x, 20); ctx.lineTo(x, CANVAS_H - 20); ctx.stroke();
    }

    // Draw wall (right side)
    ctx.fillStyle = "#9ca3af";
    ctx.fillRect(STRING_END, STRING_Y - 30, 10, 60);
    ctx.fillRect(STRING_END + 8, STRING_Y - 40, 6, 80);

    // Draw anchor (left side)
    ctx.fillStyle = "#6b7280";
    ctx.fillRect(STRING_START - 16, STRING_Y - 20, 16, 40);

    // Weight hanging
    ctx.fillStyle = "#374151";
    ctx.beginPath();
    ctx.arc(STRING_START - 8, STRING_Y + 45, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#1e40af";
    ctx.beginPath();
    ctx.arc(STRING_START - 8, STRING_Y + 45, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "white";
    ctx.font = "bold 9px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`${tension}N`, STRING_START - 8, STRING_Y + 49);

    // String (base flat line + pulse)
    ctx.beginPath();
    ctx.strokeStyle = "#1d4ed8";
    ctx.lineWidth = 3;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    // Build point-by-point path
    const PULSE_WIDTH = 50; // px
    const PULSE_HEIGHT = 50; // px amplitude

    ctx.moveTo(STRING_START, STRING_Y);
    for (let x = STRING_START; x <= STRING_END; x++) {
      let y = STRING_Y;
      if (pxPos > 0) {
        const dx = x - pxPos;
        if (Math.abs(dx) < PULSE_WIDTH / 2) {
          // Gaussian bell curve shape for the pulse
          y = STRING_Y - PULSE_HEIGHT * Math.exp(-(dx * dx) / (2 * (PULSE_WIDTH / 4) ** 2));
        }
      }
      ctx.lineTo(x, y);
    }
    ctx.stroke();

    // Pulse position indicator line
    if (pxPos > STRING_START && pxPos < STRING_END) {
      ctx.strokeStyle = "#ef4444";
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(pxPos, 20);
      ctx.lineTo(pxPos, CANVAS_H - 20);
      ctx.stroke();
      ctx.setLineDash([]);

      // Distance label
      const distM = ((pxPos - STRING_START) / (STRING_END - STRING_START)) * STRING_LEN_M;
      ctx.fillStyle = "#ef4444";
      ctx.font = "bold 11px monospace";
      ctx.textAlign = "center";
      ctx.fillText(`${distM.toFixed(2)} m`, pxPos, 16);
    }

    // Labels
    ctx.fillStyle = "#6b7280";
    ctx.font = "11px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Start (0 m)", STRING_START, CANVAS_H - 5);
    ctx.fillText("End (2 m)", STRING_END, CANVAS_H - 5);

  }, [tension]);

  useEffect(() => {
    drawScene(-1);
  }, [tension, mu, drawScene]);

  const sendPulse = () => {
    if (isAnimating) return;
    setIsAnimating(true);
    setCompleted(false);
    setElapsedTime(0);
    pulseRef.current = STRING_START;
    const t0 = performance.now();
    setStartTime(t0);

    const pixelsPerMeter = (STRING_END - STRING_START) / STRING_LEN_M;
    const pixelSpeed = velocity * pixelsPerMeter; // px/s

    const animate = (now) => {
      const dt = (now - t0) / 1000; // seconds elapsed
      const newPos = STRING_START + pixelSpeed * dt;
      pulseRef.current = newPos;
      setPulsePos(newPos);
      setElapsedTime(dt);
      drawScene(newPos);

      if (newPos < STRING_END) {
        animFrameRef.current = requestAnimationFrame(animate);
      } else {
        // Pulse reached the end
        drawScene(STRING_END + 10);
        setIsAnimating(false);
        setCompleted(true);
      }
    };

    animFrameRef.current = requestAnimationFrame(animate);
  };

  const resetPulse = () => {
    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    setIsAnimating(false);
    setCompleted(false);
    setPulsePos(-1);
    setElapsedTime(0);
    drawScene(-1);
  };

  useEffect(() => {
    return () => { if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current); };
  }, []);

  const travelTime = STRING_LEN_M / velocity; // seconds for 2m

  return (
    <div className="p-6 rounded-lg max-w-4xl mx-auto border border-gray-200">
      <h2 className="text-2xl font-bold text-center mb-6 text-gray-800">Wave Pulse in a String</h2>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-6">
        
        {/* Controls */}
        <div className="bg-white rounded-xl shadow-sm border p-5 flex flex-col gap-5">
          <h3 className="font-semibold text-gray-700 border-b pb-2">String Properties</h3>
          
          <div>
            <label className="text-sm font-medium text-gray-600 flex justify-between mb-1">
              <span>Tension (T)</span>
              <span className="font-bold text-blue-600">{tension} N</span>
            </label>
            <input type="range" min="1" max="100" step="1" value={tension}
              onChange={e => { resetPulse(); setTension(+e.target.value); }}
              className="w-full accent-blue-600" />
            <div className="flex justify-between text-xs text-gray-400 mt-1"><span>1 N</span><span>100 N</span></div>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-600 flex justify-between mb-1">
              <span>Mass Density (μ)</span>
              <span className="font-bold text-orange-600">{mu.toFixed(3)} kg/m</span>
            </label>
            <input type="range" min="0.002" max="0.1" step="0.002" value={mu}
              onChange={e => { resetPulse(); setMu(+e.target.value); }}
              className="w-full accent-orange-500" />
            <div className="flex justify-between text-xs text-gray-400 mt-1"><span>Light</span><span>Heavy</span></div>
          </div>

          <div className="mt-auto space-y-2">
            <button onClick={sendPulse} disabled={isAnimating}
              className="w-full py-3 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 transition disabled:opacity-50">
              {isAnimating ? "Pulse Traveling..." : "🌊 Send Pulse"}
            </button>
            <button onClick={resetPulse}
              className="w-full py-2 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 transition">
              Reset
            </button>
          </div>
        </div>

        {/* Canvas + Meters */}
        <div className="lg:col-span-3 flex flex-col gap-4">
          
          {/* Canvas */}
          <div className="bg-white rounded-xl shadow-sm border p-4 overflow-x-auto">
            <h3 className="font-semibold text-gray-700 mb-3 border-b pb-2">String Visualizer (2 metres)</h3>
            <canvas ref={canvasRef} width={CANVAS_W} height={CANVAS_H}
              className="w-full rounded-lg border border-gray-100 bg-white"
              style={{ minWidth: 500 }}
            />
            {completed && (
              <div className="mt-3 p-3 border border-green-300 rounded-lg text-center text-green-800 font-semibold animate-pulse">
                ✅ Pulse reached the wall! Actual travel time: {travelTime.toFixed(3)} s
              </div>
            )}
          </div>

          {/* Meter Readings */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { label: "Velocity", value: `${velocity.toFixed(2)} m/s`, color: "blue", formula: "v = √(T/μ)" },
              { label: "Tension (T)", value: `${tension} N`, color: "indigo", formula: "User set" },
              { label: "Mass Density (μ)", value: `${mu.toFixed(3)} kg/m`, color: "orange", formula: "User set" },
              { label: "Travel Time", value: isAnimating ? `${elapsedTime.toFixed(2)} s` : `${travelTime.toFixed(3)} s`, color: "green", formula: "t = L / v" },
            ].map(({ label, value, color, formula }) => (
              <div key={label} className={`bg-white rounded-xl border shadow-sm p-3 border-${color}-100`}>
                <p className="text-xs text-gray-500 font-medium">{label}</p>
                <p className={`text-xl font-bold text-${color}-600 mt-1`}>{value}</p>
                <p className="text-xs text-gray-400 font-mono mt-1">{formula}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Formula breakdown */}
      <div className="bg-white rounded-xl shadow-sm border p-5">
        <h3 className="font-semibold text-gray-700 mb-3">Live Formula Verification</h3>
        <div className="flex flex-wrap items-center gap-3 font-mono text-lg justify-center">
          <span className="bg-gray-100 px-3 py-2 rounded-lg">v = √(T / μ)</span>
          <span className="text-gray-400">=</span>
          <span className="bg-blue-50 text-blue-700 px-3 py-2 rounded-lg border border-blue-200">√({tension} / {mu.toFixed(3)})</span>
          <span className="text-gray-400">=</span>
          <span className="bg-blue-50 text-blue-700 px-3 py-2 rounded-lg border border-blue-200">√({(tension / mu).toFixed(1)})</span>
          <span className="text-gray-400">=</span>
          <span className="text-green-700 px-3 py-2 rounded-lg border border-green-300 font-bold">{velocity.toFixed(2)} m/s</span>
        </div>
      </div>
    </div>
  );
};

export default HelpVelocityOfPulse;
