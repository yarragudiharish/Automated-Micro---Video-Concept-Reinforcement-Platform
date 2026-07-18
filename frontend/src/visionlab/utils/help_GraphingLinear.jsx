import React, { useState, useMemo } from "react";

const W = 500, H = 340;
const PAD = 50;
const GRID_X = W - 2 * PAD;
const GRID_Y = H - 2 * PAD;
const ORIGIN_X = PAD + GRID_X / 2;
const ORIGIN_Y = PAD + GRID_Y / 2;
const SCALE = 20; // px per unit

const toSvgX = (x) => ORIGIN_X + x * SCALE;
const toSvgY = (y) => ORIGIN_Y - y * SCALE;

const HelpGraphingLinear = () => {
  const [m1, setM1] = useState(1);
  const [c1, setC1] = useState(0);
  const [showLine2, setShowLine2] = useState(false);
  const [m2, setM2] = useState(-1);
  const [c2, setC2] = useState(3);

  const xRange = Math.floor((GRID_X / 2) / SCALE);

  const linePts = (m, c) => {
    const x1 = -xRange - 1, x2 = xRange + 1;
    return `${toSvgX(x1)},${toSvgY(m * x1 + c)} ${toSvgX(x2)},${toSvgY(m * x2 + c)}`;
  };

  const xIntercept1 = m1 !== 0 ? (-c1 / m1).toFixed(2) : "∞";
  const xIntercept2 = m2 !== 0 ? (-c2 / m2).toFixed(2) : "∞";

  // Intersection point
  const intersection = useMemo(() => {
    if (!showLine2 || m1 === m2) return null;
    const x = (c2 - c1) / (m1 - m2);
    const y = m1 * x + c1;
    return { x: x.toFixed(2), y: y.toFixed(2), svgX: toSvgX(x), svgY: toSvgY(y) };
  }, [m1, c1, m2, c2, showLine2]);

  const gridLines = [];
  for (let i = -xRange; i <= xRange; i++) {
    if (i !== 0) {
      gridLines.push(<line key={`gx${i}`} x1={toSvgX(i)} y1={PAD} x2={toSvgX(i)} y2={H - PAD} stroke="#f0f0f0" strokeWidth="1" />);
      gridLines.push(<line key={`gy${i}`} x1={PAD} y1={toSvgY(i)} x2={W - PAD} y2={toSvgY(i)} stroke="#f0f0f0" strokeWidth="1" />);
    }
  }

  return (
    <div className="p-6 rounded-lg max-w-4xl mx-auto border border-gray-200">
      <h2 className="text-2xl font-bold text-center mb-6 text-gray-800">Linear Equation Grapher</h2>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Controls */}
        <div className="bg-white rounded-xl shadow-sm border p-5 flex flex-col gap-4">
          <h3 className="font-semibold text-gray-700 border-b pb-2">Line 1 <span className="text-blue-500">——</span></h3>

          <div className="bg-blue-50 rounded-lg p-3 text-center font-mono text-lg font-bold text-blue-800 border border-blue-200">
            y = {m1}x {c1 >= 0 ? `+ ${c1}` : `- ${Math.abs(c1)}`}
          </div>

          <div>
            <label className="text-sm font-medium text-gray-600 flex justify-between mb-1">
              <span>Slope (m)</span><span className="font-bold text-blue-600">{m1}</span>
            </label>
            <input type="range" min="-5" max="5" step="0.5" value={m1} onChange={e => setM1(+e.target.value)} className="w-full accent-blue-600" />
          </div>
          <div>
            <label className="text-sm font-medium text-gray-600 flex justify-between mb-1">
              <span>Y-Intercept (c)</span><span className="font-bold text-blue-600">{c1}</span>
            </label>
            <input type="range" min="-6" max="6" step="0.5" value={c1} onChange={e => setC1(+e.target.value)} className="w-full accent-blue-600" />
          </div>

          <div className="space-y-1 text-sm">
            <div className="flex justify-between px-3 py-1 rounded"><span>X-intercept</span><span className="font-bold">({xIntercept1}, 0)</span></div>
            <div className="flex justify-between px-3 py-1 rounded"><span>Y-intercept</span><span className="font-bold">(0, {c1})</span></div>
          </div>

          <div className="border-t pt-4">
            <button onClick={() => setShowLine2(!showLine2)}
              className={`w-full py-2 rounded-lg font-bold transition-all ${showLine2 ? "bg-orange-500 text-white" : "bg-white border border-orange-400 text-orange-600 hover:bg-orange-50"}`}>
              {showLine2 ? "Hide" : "Add"} Line 2
            </button>
          </div>

          {showLine2 && (
            <>
              <h3 className="font-semibold text-gray-700 border-t pt-3">Line 2 <span className="text-orange-500">- - -</span></h3>
              <div className="bg-orange-50 rounded-lg p-3 text-center font-mono text-lg font-bold text-orange-800 border border-orange-200">
                y = {m2}x {c2 >= 0 ? `+ ${c2}` : `- ${Math.abs(c2)}`}
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600 flex justify-between mb-1">
                  <span>Slope (m)</span><span className="font-bold text-orange-600">{m2}</span>
                </label>
                <input type="range" min="-5" max="5" step="0.5" value={m2} onChange={e => setM2(+e.target.value)} className="w-full accent-orange-500" />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600 flex justify-between mb-1">
                  <span>Y-Intercept (c)</span><span className="font-bold text-orange-600">{c2}</span>
                </label>
                <input type="range" min="-6" max="6" step="0.5" value={c2} onChange={e => setC2(+e.target.value)} className="w-full accent-orange-500" />
              </div>

              {intersection && (
                <div className="border border-green-200 rounded-lg p-3 text-center text-sm">
                  <p className="font-semibold text-green-700">Intersection Point</p>
                  <p className="font-mono font-bold text-green-800">({intersection.x}, {intersection.y})</p>
                </div>
              )}
              {m1 === m2 && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-center text-sm text-yellow-700 font-medium">
                  ⚠️ Parallel lines — no intersection!
                </div>
              )}
            </>
          )}
        </div>

        {/* Graph */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border p-4">
          <h3 className="font-semibold text-gray-700 mb-3 border-b pb-2">Coordinate Graph</h3>
          <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-lg bg-slate-50 border border-gray-100">

            {/* Grid */}
            {gridLines}

            {/* Axes */}
            <line x1={PAD} y1={ORIGIN_Y} x2={W - PAD} y2={ORIGIN_Y} stroke="#94a3b8" strokeWidth="2" />
            <line x1={ORIGIN_X} y1={PAD} x2={ORIGIN_X} y2={H - PAD} stroke="#94a3b8" strokeWidth="2" />

            {/* Axis labels */}
            <text x={W - PAD + 4} y={ORIGIN_Y + 4} fontSize="12" fill="#64748b" fontWeight="bold">x</text>
            <text x={ORIGIN_X + 4} y={PAD - 4} fontSize="12" fill="#64748b" fontWeight="bold">y</text>

            {/* Tick marks */}
            {[-4,-3,-2,-1,1,2,3,4].map(n => (
              <g key={n}>
                <line x1={toSvgX(n)} y1={ORIGIN_Y - 4} x2={toSvgX(n)} y2={ORIGIN_Y + 4} stroke="#94a3b8" strokeWidth="1.5" />
                <text x={toSvgX(n)} y={ORIGIN_Y + 16} textAnchor="middle" fontSize="10" fill="#94a3b8">{n}</text>
                <line x1={ORIGIN_X - 4} y1={toSvgY(n)} x2={ORIGIN_X + 4} y2={toSvgY(n)} stroke="#94a3b8" strokeWidth="1.5" />
                <text x={ORIGIN_X - 8} y={toSvgY(n) + 4} textAnchor="end" fontSize="10" fill="#94a3b8">{n}</text>
              </g>
            ))}
            <text x={ORIGIN_X - 8} y={ORIGIN_Y + 4} textAnchor="end" fontSize="10" fill="#94a3b8">0</text>

            {/* Line 1 */}
            <polyline points={linePts(m1, c1)} fill="none" stroke="#2563eb" strokeWidth="2.5" strokeLinecap="round" />

            {/* Y-intercept dot Line 1 */}
            <circle cx={toSvgX(0)} cy={toSvgY(c1)} r="5" fill="#2563eb" />
            <text x={toSvgX(0) + 8} y={toSvgY(c1) - 6} fontSize="11" fill="#2563eb" fontWeight="bold">(0, {c1})</text>

            {/* Line 2 */}
            {showLine2 && (
              <>
                <polyline points={linePts(m2, c2)} fill="none" stroke="#ea580c" strokeWidth="2.5" strokeDasharray="8 4" strokeLinecap="round" />
                <circle cx={toSvgX(0)} cy={toSvgY(c2)} r="5" fill="#ea580c" />
              </>
            )}

            {/* Intersection */}
            {intersection && (
              <>
                <circle cx={intersection.svgX} cy={intersection.svgY} r="7" fill="#16a34a" stroke="white" strokeWidth="2" />
                <text x={intersection.svgX + 10} y={intersection.svgY - 6} fontSize="11" fill="#16a34a" fontWeight="bold">
                  ({intersection.x}, {intersection.y})
                </text>
              </>
            )}
          </svg>
        </div>
      </div>
    </div>
  );
};

export default HelpGraphingLinear;
