import React, { useState, useMemo } from "react";

const STD_ANGLES = [0, 30, 45, 60, 90];

const HelpTrigonometricRatios = () => {
  const [angle, setAngle] = useState(30);

  const rad = (angle * Math.PI) / 180;
  const sinVal = Math.sin(rad);
  const cosVal = Math.cos(rad);
  const tanVal = angle === 90 ? Infinity : Math.tan(rad);

  // Unit circle center and radius (in SVG coords)
  const CX = 150, CY = 150, R = 110;

  // Point on unit circle
  const px = CX + R * cosVal;
  const py = CY - R * sinVal; // SVG y is flipped

  // Triangle vertices
  const originX = CX, originY = CY;
  const adjX = px, adjY = CY;       // end of adjacent side (same y as center)

  // Right-triangle sides
  const hyp = R;
  const opp = Math.abs(R * sinVal);
  const adj = Math.abs(R * cosVal);

  const ratios = [
    { label: "sin θ", value: sinVal, formula: "Opp / Hyp", color: "#2563eb" },
    { label: "cos θ", value: cosVal, formula: "Adj / Hyp", color: "#16a34a" },
    { label: "tan θ", value: tanVal, formula: "Opp / Adj", color: "#ea580c", isInf: angle === 90 },
    { label: "cosec θ", value: sinVal !== 0 ? 1 / sinVal : Infinity, formula: "Hyp / Opp", color: "#7c3aed", isInf: angle === 0 },
    { label: "sec θ", value: cosVal !== 0 ? 1 / cosVal : Infinity, formula: "Hyp / Adj", color: "#dc2626", isInf: angle === 90 },
    { label: "cot θ", value: tanVal !== 0 && tanVal !== Infinity ? 1 / tanVal : (angle === 0 ? Infinity : 0), formula: "Adj / Opp", color: "#b45309", isInf: angle === 0 },
  ];

  const fmt = (v, isInf) => {
    if (isInf || !isFinite(v)) return "∞ (undefined)";
    return v.toFixed(4);
  };

  return (
    <div className="p-6 rounded-lg max-w-4xl mx-auto border border-gray-200">
      <h2 className="text-2xl font-bold text-center mb-6 text-gray-800">Interactive Trigonometric Ratios Explorer</h2>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">

        {/* Unit Circle + Triangle */}
        <div className="lg:col-span-3 bg-white rounded-xl shadow-sm border p-5">
          <h3 className="font-semibold text-gray-700 mb-4 border-b pb-2">Unit Circle & Right Triangle</h3>

          {/* Angle Controls */}
          <div className="mb-4">
            <label className="text-sm font-medium text-gray-600 flex justify-between mb-1">
              <span>Angle (θ)</span>
              <span className="font-bold text-purple-600 text-lg">{angle}°</span>
            </label>
            <input type="range" min="0" max="90" step="1" value={angle}
              onChange={e => setAngle(+e.target.value)} className="w-full accent-purple-600 mb-3" />

            {/* Snap buttons */}
            <div className="flex gap-2 flex-wrap">
              {STD_ANGLES.map(a => (
                <button key={a} onClick={() => setAngle(a)}
                  className={`px-3 py-1 rounded-full text-sm font-bold transition-all ${angle === a ? "bg-purple-600 text-white shadow" : "bg-gray-100 text-gray-600 hover:bg-purple-100"}`}>
                  {a}°
                </button>
              ))}
            </div>
          </div>

          {/* SVG Drawing */}
          <svg viewBox="0 0 300 300" className="w-full max-w-4xl mx-auto rounded-lg border bg-slate-50">

            {/* Grid */}
            <line x1={CX} y1="20" x2={CX} y2="280" stroke="#e2e8f0" strokeWidth="1" />
            <line x1="20" y1={CY} x2="280" y2={CY} stroke="#e2e8f0" strokeWidth="1" />

            {/* Unit Circle */}
            <circle cx={CX} cy={CY} r={R} fill="none" stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="5 4" />

            {/* Angle arc */}
            {angle > 0 && (
              <path
                d={`M ${CX + 30} ${CY} A 30 30 0 0 0 ${CX + 30 * cosVal} ${CY - 30 * sinVal}`}
                fill="#ede9fe" stroke="#7c3aed" strokeWidth="1.5"
              />
            )}
            <text x={CX + 14} y={CY - 8} fontSize="11" fill="#7c3aed" fontWeight="bold">θ={angle}°</text>

            {/* Hypotenuse (purple) */}
            <line x1={originX} y1={originY} x2={px} y2={py} stroke="#7c3aed" strokeWidth="2.5" />
            <text x={(originX + px) / 2 - 20} y={(originY + py) / 2 - 6} fontSize="10" fill="#7c3aed" fontWeight="bold">Hyp</text>

            {/* Adjacent (green, horizontal) */}
            {angle !== 90 && (
              <>
                <line x1={originX} y1={originY} x2={adjX} y2={adjY} stroke="#16a34a" strokeWidth="2.5" />
                <text x={(originX + adjX) / 2 - 8} y={CY + 14} fontSize="10" fill="#16a34a" fontWeight="bold">Adj</text>
              </>
            )}

            {/* Opposite (blue, vertical) */}
            {angle !== 0 && (
              <>
                <line x1={adjX} y1={adjY} x2={px} y2={py} stroke="#2563eb" strokeWidth="2.5" />
                <text x={px + 6} y={(adjY + py) / 2} fontSize="10" fill="#2563eb" fontWeight="bold">Opp</text>
              </>
            )}

            {/* Right angle box */}
            {angle > 0 && angle < 90 && (
              <rect x={adjX - 8} y={adjY - 8} width="8" height="8" fill="none" stroke="#6b7280" strokeWidth="1.5" />
            )}

            {/* Point on circle */}
            <circle cx={px} cy={py} r="6" fill="#7c3aed" />

            {/* sin projection (y) */}
            <line x1={px} y1={py} x2={px} y2={CY} stroke="#2563eb" strokeDasharray="4 3" strokeWidth="1.5" opacity="0.7" />

            {/* cos projection (x) */}
            <line x1={CX} y1={CY} x2={px} y2={CY} stroke="#16a34a" strokeDasharray="4 3" strokeWidth="1.5" opacity="0.7" />

            {/* Origin */}
            <circle cx={CX} cy={CY} r="4" fill="#374151" />
            <text x={CX - 14} y={CY + 14} fontSize="10" fill="#374151" fontWeight="bold">O</text>
          </svg>
        </div>

        {/* Ratios Panel */}
        <div className="lg:col-span-2 flex flex-col gap-3">
          <div className="bg-white rounded-xl shadow-sm border p-5">
            <h3 className="font-semibold text-gray-700 mb-3 border-b pb-2">📐 Ratio Values at θ = {angle}°</h3>
            <div className="space-y-3">
              {ratios.map(({ label, value, formula, color, isInf }) => (
                <div key={label} className="flex items-center gap-3 p-2 rounded-lg border" style={{ borderLeftColor: color, borderLeftWidth: 4 }}>
                  <div className="min-w-[64px]">
                    <p className="font-bold text-sm" style={{ color }}>{label}</p>
                    <p className="text-[10px] text-gray-400 font-mono">{formula}</p>
                  </div>
                  <div className="flex-1 text-right">
                    <p className="font-mono font-bold text-gray-800">{fmt(value, isInf)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Triangle side lengths */}
          <div className="bg-white rounded-xl shadow-sm border p-5">
            <h3 className="font-semibold text-gray-700 mb-3 border-b pb-2">📏 Triangle Sides</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between bg-purple-50 px-3 py-2 rounded">
                <span className="text-purple-700 font-medium">Hypotenuse</span>
                <span className="font-bold">{hyp.toFixed(1)} units</span>
              </div>
              <div className="flex justify-between px-3 py-2 rounded">
                <span className="text-green-700 font-medium">Adjacent</span>
                <span className="font-bold">{adj.toFixed(1)} units</span>
              </div>
              <div className="flex justify-between bg-blue-50 px-3 py-2 rounded">
                <span className="text-blue-700 font-medium">Opposite</span>
                <span className="font-bold">{opp.toFixed(1)} units</span>
              </div>
            </div>

            {/* Identity verification */}
            <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-xs font-mono text-center">
              <p className="font-bold text-yellow-800 mb-1">Pythagorean Identity Check</p>
              <p>sin²θ + cos²θ = {(sinVal ** 2 + cosVal ** 2).toFixed(4)}</p>
              <p className="text-green-700 font-bold mt-1">
                {Math.abs(sinVal ** 2 + cosVal ** 2 - 1) < 0.001 ? "✅ Always = 1" : "❌"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HelpTrigonometricRatios;
