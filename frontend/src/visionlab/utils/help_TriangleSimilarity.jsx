import React, { useState, useMemo } from "react";

const HelpTriangleSimilarity = () => {
  const [scaleFactor, setScaleFactor] = useState(1.5);
  const [rotation, setRotation] = useState(0);
  const [criterion, setCriterion] = useState("AA");

  // Base triangle vertices (fixed, nice scalene triangle)
  const BASE = [
    { x: 80, y: 220 },   // A (bottom left)
    { x: 220, y: 220 },  // B (bottom right)
    { x: 130, y: 100 },  // C (top)
  ];

  // Centroid of base triangle
  const centroid = {
    x: (BASE[0].x + BASE[1].x + BASE[2].x) / 3,
    y: (BASE[0].y + BASE[1].y + BASE[2].y) / 3,
  };

  // Scale + rotate around centroid to get similar triangle
  const similarTriangle = useMemo(() => {
    const rad = (rotation * Math.PI) / 180;
    return BASE.map(v => {
      const dx = v.x - centroid.x;
      const dy = v.y - centroid.y;
      // Scale
      const sx = dx * scaleFactor;
      const sy = dy * scaleFactor;
      // Rotate
      const rx = sx * Math.cos(rad) - sy * Math.sin(rad);
      const ry = sx * Math.sin(rad) + sy * Math.cos(rad);
      return {
        x: Math.round(centroid.x + 280 + rx), // offset to right side
        y: Math.round(centroid.y + ry),
      };
    });
  }, [scaleFactor, rotation]);

  // Calculate side lengths
  const dist = (p1, p2) => Math.sqrt((p2.x - p1.x) ** 2 + (p2.y - p1.y) ** 2);

  const baseAB = dist(BASE[0], BASE[1]);
  const baseBC = dist(BASE[1], BASE[2]);
  const baseCA = dist(BASE[2], BASE[0]);

  const simDE = dist(similarTriangle[0], similarTriangle[1]);
  const simEF = dist(similarTriangle[1], similarTriangle[2]);
  const simFD = dist(similarTriangle[2], similarTriangle[0]);

  // Angle at a vertex using law of cosines
  const angle = (a, b, c) => {
    const ab = dist(a, b), ac = dist(a, c), bc = dist(b, c);
    return Math.acos((ab * ab + ac * ac - bc * bc) / (2 * ab * ac)) * (180 / Math.PI);
  };

  const angA = angle(BASE[0], BASE[1], BASE[2]).toFixed(1);
  const angB = angle(BASE[1], BASE[0], BASE[2]).toFixed(1);
  const angC = angle(BASE[2], BASE[0], BASE[1]).toFixed(1);
  const angD = angle(similarTriangle[0], similarTriangle[1], similarTriangle[2]).toFixed(1);
  const angE = angle(similarTriangle[1], similarTriangle[0], similarTriangle[2]).toFixed(1);
  const angF = angle(similarTriangle[2], similarTriangle[0], similarTriangle[1]).toFixed(1);

  const ratio1 = (simDE / baseAB).toFixed(3);
  const ratio2 = (simEF / baseBC).toFixed(3);
  const ratio3 = (simFD / baseCA).toFixed(3);
  const isVerified = Math.abs(ratio1 - scaleFactor) < 0.01 && Math.abs(ratio2 - scaleFactor) < 0.01;

  const toPolyPts = (pts) => pts.map(p => `${p.x},${p.y}`).join(" ");

  return (
    <div className="p-6 rounded-lg max-w-4xl mx-auto border border-gray-200">
      <h2 className="text-2xl font-bold text-center mb-6 text-gray-800">Triangle Similarity Explorer</h2>

      {/* Criterion selector */}
      <div className="flex justify-center gap-3 mb-6">
        {["AA", "SAS", "SSS"].map(c => (
          <button key={c} onClick={() => setCriterion(c)}
            className={`px-5 py-2 rounded-full font-bold transition-all ${criterion === c ? "bg-purple-600 text-white shadow" : "bg-white border text-gray-600 hover:bg-purple-50"}`}>
            {c}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Controls */}
        <div className="bg-white rounded-xl shadow-sm border p-5 flex flex-col gap-5">
          <h3 className="font-semibold text-gray-700 border-b pb-2">Controls</h3>

          <div>
            <label className="text-sm font-medium text-gray-600 flex justify-between mb-1">
              <span>Scale Factor (k)</span>
              <span className="font-bold text-purple-600">{scaleFactor.toFixed(2)}×</span>
            </label>
            <input type="range" min="0.3" max="2.5" step="0.05" value={scaleFactor}
              onChange={e => setScaleFactor(+e.target.value)} className="w-full accent-purple-600" />
            <div className="flex justify-between text-xs text-gray-400 mt-1"><span>0.3×</span><span>2.5×</span></div>
          </div>

          <div>
            <label className="text-sm font-medium text-gray-600 flex justify-between mb-1">
              <span>Rotation</span>
              <span className="font-bold text-orange-500">{rotation}°</span>
            </label>
            <input type="range" min="0" max="360" step="5" value={rotation}
              onChange={e => setRotation(+e.target.value)} className="w-full accent-orange-500" />
          </div>

          {/* Verification badge */}
          <div className={`mt-auto p-4 rounded-xl text-center font-semibold border-2 ${isVerified ? "border-green-300 text-green-700" : "bg-red-50 border-red-200 text-red-700"}`}>
            {isVerified
              ? `✅ Triangles ARE Similar!\n△ABC ~ △DEF (${criterion})`
              : "⚠️ Checking similarity..."}
          </div>

          <div className="text-xs text-gray-500 rounded-lg p-3 border">
            <p className="font-semibold mb-1">Current Criterion: {criterion}</p>
            {criterion === "AA" && <p>Two pairs of corresponding angles are equal → triangles are similar.</p>}
            {criterion === "SAS" && <p>One angle is equal and including sides are proportional → triangles are similar.</p>}
            {criterion === "SSS" && <p>All three side ratios are equal → triangles are similar.</p>}
          </div>
        </div>

        {/* SVG Diagram */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border p-4 flex flex-col gap-4">
          <h3 className="font-semibold text-gray-700 border-b pb-2">Visual Diagram</h3>

          <svg viewBox="0 0 560 300" className="w-full rounded-lg bg-slate-50 border border-gray-100" style={{ minHeight: 260 }}>

            {/* Grid dots */}
            {[...Array(10)].map((_, i) => [...Array(6)].map((_, j) => (
              <circle key={`${i}-${j}`} cx={30 + i * 55} cy={30 + j * 48} r="1.5" fill="#e2e8f0" />
            )))}

            {/* Base triangle (blue) */}
            <polygon points={toPolyPts(BASE)} fill="#dbeafe" stroke="#2563eb" strokeWidth="2.5" />
            {BASE.map((v, i) => (
              <g key={`base-${i}`}>
                <circle cx={v.x} cy={v.y} r="5" fill="#1d4ed8" />
                <text x={v.x + (i === 0 ? -14 : i === 1 ? 8 : -5)} y={v.y + (i < 2 ? 16 : -8)} fontSize="13" fontWeight="bold" fill="#1e40af">
                  {["A", "B", "C"][i]}
                </text>
              </g>
            ))}

            {/* Angle arcs on base */}
            <text x={BASE[0].x + 14} y={BASE[0].y - 5} fontSize="10" fill="#1e40af">{angA}°</text>
            <text x={BASE[1].x - 32} y={BASE[1].y - 5} fontSize="10" fill="#1e40af">{angB}°</text>
            <text x={BASE[2].x + 6} y={BASE[2].y + 14} fontSize="10" fill="#1e40af">{angC}°</text>

            {/* Similar triangle (orange) */}
            <polygon points={toPolyPts(similarTriangle)} fill="#ffedd5" stroke="#ea580c" strokeWidth="2.5" strokeDasharray="6 3" />
            {similarTriangle.map((v, i) => (
              <g key={`sim-${i}`}>
                <circle cx={v.x} cy={v.y} r="5" fill="#c2410c" />
                <text x={v.x + (i === 0 ? -14 : i === 1 ? 8 : -5)} y={v.y + (i < 2 ? 16 : -8)} fontSize="13" fontWeight="bold" fill="#c2410c">
                  {["D", "E", "F"][i]}
                </text>
              </g>
            ))}

            {/* Angle arcs on similar */}
            <text x={similarTriangle[0].x + 8} y={similarTriangle[0].y - 4} fontSize="10" fill="#c2410c">{angD}°</text>
            <text x={similarTriangle[1].x - 32} y={similarTriangle[1].y - 4} fontSize="10" fill="#c2410c">{angE}°</text>
            <text x={similarTriangle[2].x + 4} y={similarTriangle[2].y + 14} fontSize="10" fill="#c2410c">{angF}°</text>

            {/* Legend */}
            <g transform="translate(10, 270)">
              <rect width="14" height="10" fill="#dbeafe" stroke="#2563eb" strokeWidth="1.5" rx="2"/>
              <text x="18" y="9" fontSize="10" fill="#374151">△ABC (Base)</text>
              <rect x="100" width="14" height="10" fill="#ffedd5" stroke="#ea580c" strokeWidth="1.5" rx="2"/>
              <text x="118" y="9" fontSize="10" fill="#374151">△DEF (Similar, k={scaleFactor.toFixed(2)})</text>
            </g>
          </svg>

          {/* Side ratio table */}
          <div className="grid grid-cols-3 gap-3 text-sm text-center">
            {[
              { label: "AB / DE", base: baseAB.toFixed(1), sim: simDE.toFixed(1), ratio: ratio1 },
              { label: "BC / EF", base: baseBC.toFixed(1), sim: simEF.toFixed(1), ratio: ratio2 },
              { label: "CA / FD", base: baseCA.toFixed(1), sim: simFD.toFixed(1), ratio: ratio3 },
            ].map(({ label, base, sim, ratio }) => (
              <div key={label} className="rounded-lg p-3 border">
                <p className="font-semibold text-gray-700 mb-1">{label}</p>
                <p className="text-xs text-blue-600">{base} px</p>
                <p className="text-xs text-orange-600">{sim} px</p>
                <p className="font-bold text-green-700 mt-1">k = {ratio}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default HelpTriangleSimilarity;
