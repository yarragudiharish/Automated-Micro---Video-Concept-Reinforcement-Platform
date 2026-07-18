import React, { useState } from "react";

const REAL_WORLD = [
  { name: "Marble", r: 0.8, color: "#60a5fa" },
  { name: "Tennis Ball", r: 3.3, color: "#84cc16" },
  { name: "Football", r: 11, color: "#f97316" },
  { name: "Basketball", r: 12, color: "#dc2626" },
  { name: "Globe", r: 25, color: "#2563eb" },
];

const HelpSphereCalculator = () => {
  const [radius, setRadius] = useState(5);
  const [compareRadius, setCompareRadius] = useState(10);
  const [showCompare, setShowCompare] = useState(false);
  const [selectedPreset, setSelectedPreset] = useState(null);

  const PI = Math.PI;

  const surfaceArea = (r) => (4 * PI * r * r).toFixed(2);
  const volume = (r) => ((4 / 3) * PI * r * r * r).toFixed(2);

  const sa1 = surfaceArea(radius);
  const v1 = volume(radius);
  const sa2 = surfaceArea(compareRadius);
  const v2 = volume(compareRadius);

  const saRatio = (sa2 / sa1).toFixed(2);
  const vRatio = (v2 / v1).toFixed(2);

  // SVG sphere visualization — max visual radius 80px
  const maxR = 80;
  const visR1 = Math.max((radius / 20) * maxR, 6);
  const visR2 = Math.max((compareRadius / 20) * maxR, 6);

  const SphereVisual = ({ r, color, label }) => (
    <div className="flex flex-col items-center gap-2">
      <svg width={180} height={180} viewBox="0 0 180 180">
        {/* Gradient for 3D effect */}
        <defs>
          <radialGradient id={`grad-${label}`} cx="38%" cy="35%" r="60%">
            <stop offset="0%" stopColor="white" stopOpacity="0.7" />
            <stop offset="60%" stopColor={color} stopOpacity="0.9" />
            <stop offset="100%" stopColor={color} stopOpacity="1" />
          </radialGradient>
        </defs>
        {/* Shadow */}
        <ellipse cx="90" cy="168" rx={r * 0.8} ry={r * 0.2} fill="#00000022" />
        {/* Sphere */}
        <circle cx="90" cy="90" r={r} fill={`url(#grad-${label})`} />
        {/* Equator dashed line */}
        <ellipse cx="90" cy="90" rx={r} ry={r * 0.3} fill="none" stroke="white" strokeWidth="1" strokeDasharray="4 3" opacity="0.5" />
        {/* Radius line */}
        <line x1="90" y1="90" x2={90 + r} y2="90" stroke="white" strokeWidth="1.5" strokeDasharray="3 2" />
        <text x={90 + r / 2} y="84" textAnchor="middle" fontSize="10" fill="white" fontWeight="bold">r</text>
      </svg>
      <p className="font-bold text-gray-700">{label} (r = {r} cm)</p>
    </div>
  );

  return (
    <div className="p-6 rounded-lg max-w-4xl mx-auto border border-gray-200">
      <h2 className="text-2xl font-bold text-center mb-6 text-gray-800">Sphere Calculator & Visualizer</h2>

      {/* Mode Toggle */}
      <div className="flex justify-center gap-4 mb-6">
        <button onClick={() => setShowCompare(false)}
          className={`px-5 py-2 rounded-full font-bold transition-all ${!showCompare ? "bg-purple-600 text-white shadow" : "bg-white border text-gray-600 hover:bg-purple-50"}`}>
          🔵 Single Sphere
        </button>
        <button onClick={() => setShowCompare(true)}
          className={`px-5 py-2 rounded-full font-bold transition-all ${showCompare ? "bg-purple-600 text-white shadow" : "bg-white border text-gray-600 hover:bg-purple-50"}`}>
          ⚖️ Compare Two Spheres
        </button>
      </div>

      {!showCompare ? (
        /* ─── SINGLE SPHERE MODE ─── */
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* Controls + Visual */}
          <div className="bg-white rounded-xl shadow-sm border p-6 flex flex-col items-center gap-4">
            <SphereVisual r={visR1} color="#7c3aed" label="Sphere" />

            <div className="w-full">
              <label className="text-sm font-medium text-gray-600 flex justify-between mb-1">
                <span>Radius (r)</span>
                <span className="font-bold text-purple-600 text-lg">{radius} cm</span>
              </label>
              <input type="range" min="1" max="20" step="0.5" value={radius}
                onChange={e => { setRadius(+e.target.value); setSelectedPreset(null); }}
                className="w-full accent-purple-600" />
              <div className="flex justify-between text-xs text-gray-400 mt-1"><span>1 cm</span><span>20 cm</span></div>
            </div>

            {/* Real-world presets */}
            <div className="w-full">
              <p className="text-sm font-semibold text-gray-500 mb-2">Real-World Objects:</p>
              <div className="flex flex-wrap gap-2">
                {REAL_WORLD.map(obj => (
                  <button key={obj.name}
                    onClick={() => { setRadius(obj.r); setSelectedPreset(obj.name); }}
                    className={`text-xs px-3 py-1.5 rounded-full font-medium border transition-all ${selectedPreset === obj.name ? "text-white shadow-md" : "bg-white text-gray-600 border-gray-200 hover:border-gray-400"}`}
                    style={{ background: selectedPreset === obj.name ? obj.color : undefined, borderColor: selectedPreset === obj.name ? obj.color : undefined }}>
                    {obj.name}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Results */}
          <div className="bg-white rounded-xl shadow-sm border p-6 flex flex-col gap-4">
            <h3 className="font-semibold text-gray-700 border-b pb-2">📊 Calculated Values</h3>

            <div className="space-y-4">
              <div className="bg-blue-50 rounded-xl p-4 border border-blue-100">
                <p className="text-xs text-blue-600 font-semibold uppercase tracking-wide">Surface Area</p>
                <p className="font-mono text-sm text-gray-600 mt-1">A = 4 × π × r²</p>
                <p className="font-mono text-sm text-gray-500">= 4 × π × {radius}²</p>
                <p className="text-3xl font-bold text-blue-700 mt-2">{sa1} cm²</p>
              </div>

              <div className="bg-purple-50 rounded-xl p-4 border border-purple-100">
                <p className="text-xs text-purple-600 font-semibold uppercase tracking-wide">Volume</p>
                <p className="font-mono text-sm text-gray-600 mt-1">V = (4/3) × π × r³</p>
                <p className="font-mono text-sm text-gray-500">= (4/3) × π × {radius}³</p>
                <p className="text-3xl font-bold text-purple-700 mt-2">{v1} cm³</p>
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-lg p-3 border text-center">
                  <p className="text-xs text-gray-500">Diameter</p>
                  <p className="font-bold text-gray-800 text-lg">{(2 * radius).toFixed(1)} cm</p>
                </div>
                <div className="rounded-lg p-3 border text-center">
                  <p className="text-xs text-gray-500">Circumference</p>
                  <p className="font-bold text-gray-800 text-lg">{(2 * PI * radius).toFixed(2)} cm</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* ─── COMPARE MODE ─── */
        <div className="flex flex-col gap-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Sphere 1 */}
            <div className="bg-white rounded-xl shadow-sm border p-5 flex flex-col items-center gap-3">
              <SphereVisual r={visR1} color="#7c3aed" label="Sphere A" />
              <div className="w-full">
                <label className="text-sm font-medium flex justify-between mb-1 text-gray-600">
                  <span>Radius A</span><span className="font-bold text-purple-600">{radius} cm</span>
                </label>
                <input type="range" min="1" max="20" step="0.5" value={radius} onChange={e => setRadius(+e.target.value)} className="w-full accent-purple-600" />
              </div>
              <div className="w-full space-y-2 text-sm">
                <div className="flex justify-between bg-blue-50 px-3 py-1.5 rounded"><span>Surface Area</span><span className="font-bold text-blue-700">{sa1} cm²</span></div>
                <div className="flex justify-between bg-purple-50 px-3 py-1.5 rounded"><span>Volume</span><span className="font-bold text-purple-700">{v1} cm³</span></div>
              </div>
            </div>

            {/* Sphere 2 */}
            <div className="bg-white rounded-xl shadow-sm border p-5 flex flex-col items-center gap-3">
              <SphereVisual r={visR2} color="#ea580c" label="Sphere B" />
              <div className="w-full">
                <label className="text-sm font-medium flex justify-between mb-1 text-gray-600">
                  <span>Radius B</span><span className="font-bold text-orange-600">{compareRadius} cm</span>
                </label>
                <input type="range" min="1" max="20" step="0.5" value={compareRadius} onChange={e => setCompareRadius(+e.target.value)} className="w-full accent-orange-500" />
              </div>
              <div className="w-full space-y-2 text-sm">
                <div className="flex justify-between bg-orange-50 px-3 py-1.5 rounded"><span>Surface Area</span><span className="font-bold text-orange-700">{sa2} cm²</span></div>
                <div className="flex justify-between bg-red-50 px-3 py-1.5 rounded"><span>Volume</span><span className="font-bold text-red-700">{v2} cm³</span></div>
              </div>
            </div>
          </div>

          {/* Comparison summary */}
          <div className="bg-white rounded-xl shadow-sm border p-5">
            <h3 className="font-semibold text-gray-700 border-b pb-2 mb-4">⚖️ Comparison: Sphere B vs Sphere A</h3>
            <div className="grid grid-cols-3 gap-4 text-center">
              <div className="rounded-lg p-4 border">
                <p className="text-sm text-gray-500">Radius Ratio</p>
                <p className="text-2xl font-bold text-gray-800">{(compareRadius / radius).toFixed(2)}×</p>
                <p className="text-xs text-gray-500 font-mono">r_B / r_A</p>
              </div>
              <div className="bg-blue-50 rounded-lg p-4 border border-blue-100">
                <p className="text-sm text-blue-600">Surface Area Ratio</p>
                <p className="text-2xl font-bold text-blue-800">{saRatio}×</p>
                <p className="text-xs text-gray-500 font-mono">= (r_B/r_A)²</p>
              </div>
              <div className="bg-purple-50 rounded-lg p-4 border border-purple-100">
                <p className="text-sm text-purple-600">Volume Ratio</p>
                <p className="text-2xl font-bold text-purple-800">{vRatio}×</p>
                <p className="text-xs text-gray-500 font-mono">= (r_B/r_A)³</p>
              </div>
            </div>
            <p className="mt-4 text-sm text-gray-500 text-center bg-yellow-50 border border-yellow-200 rounded-lg p-3">
              💡 <strong>Square-Cube Law:</strong> When radius increases by k×, Surface Area increases by k²× and Volume by k³×.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default HelpSphereCalculator;
