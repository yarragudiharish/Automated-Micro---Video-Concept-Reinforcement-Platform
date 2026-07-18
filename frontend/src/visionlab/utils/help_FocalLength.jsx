import React, { useState, useMemo } from "react";

const HelpFocalLength = () => {
  const [mirrorType, setMirrorType] = useState("concave"); // 'concave' | 'convex'
  const [focalLength, setFocalLength] = useState(15);       // absolute value in cm
  const [objectDist, setObjectDist] = useState(40);         // absolute value in cm

  // Sign convention: concave f is negative, convex f is positive
  const f = mirrorType === "concave" ? -focalLength : focalLength;
  const u = -objectDist; // object always on same side as incident light → negative

  // Mirror formula: 1/v = 1/f - 1/u
  const v = useMemo(() => {
    const inv_v = 1 / f - 1 / u;
    if (inv_v === 0) return Infinity;
    return 1 / inv_v;
  }, [f, u]);

  const magnification = v === Infinity ? null : -(v / u);
  const isReal = v < 0;
  const isErect = magnification !== null && magnification > 0;
  const isMagnified = magnification !== null && Math.abs(magnification) > 1;

  const imageNature = v === Infinity
    ? "At Infinity"
    : `${isReal ? "Real" : "Virtual"}, ${isErect ? "Erect" : "Inverted"}, ${isMagnified ? "Magnified" : Math.abs(magnification?.toFixed(2)) === "1.00" ? "Same size" : "Diminished"}`;

  // ── Canvas coordinate helpers ──────────────────────────────────────────────
  // Principal axis sits at y=130 in a 600×260 canvas
  // Mirror is at x=300; 1 cm = 4 px (max 75 cm shown)
  const PX_PER_CM = 4;
  const MIRROR_X = 300;
  const AXIS_Y = 130;
  const W = 600;
  const H = 260;

  const cmToPx = (cm) => MIRROR_X + cm * PX_PER_CM;  // negative cm → left
  const objX = cmToPx(u);   // always left of mirror
  const imgX = v === Infinity ? (mirrorType === "concave" ? 20 : W - 20) : cmToPx(v);

  const objHeight = 50;
  const imgHeight = magnification === null ? 0 : Math.min(Math.max(objHeight * magnification, -100), 100);

  const fX = cmToPx(f);
  const cX = cmToPx(2 * f);

  return (
    <div className="p-6 rounded-lg max-w-4xl mx-auto border border-gray-200">
      <h2 className="text-2xl font-bold text-center mb-6 text-gray-800">Mirror Ray Diagram Simulator</h2>

      {/* Mirror Type Switcher */}
      <div className="flex justify-center gap-4 mb-6">
        {["concave", "convex"].map(type => (
          <button key={type} onClick={() => setMirrorType(type)}
            className={`px-6 py-2 rounded-full font-bold transition-all ${mirrorType === type ? "bg-blue-600 text-white shadow" : "bg-white border text-gray-600 hover:"}`}>
            {type === "concave" ? "🔵 Concave Mirror" : "🟡 Convex Mirror"}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">

        {/* Controls */}
        <div className="bg-white rounded-xl shadow-sm border p-5 flex flex-col gap-5">
          <h3 className="font-semibold text-gray-700 border-b pb-2">Controls</h3>

          <div>
            <label className="text-sm font-medium text-gray-600 flex justify-between mb-1">
              <span>Focal Length |f|</span>
              <span className="font-bold text-blue-600">{focalLength} cm</span>
            </label>
            <input type="range" min="5" max="50" value={focalLength} onChange={e => setFocalLength(+e.target.value)} className="w-full accent-blue-600" />
          </div>

          <div>
            <label className="text-sm font-medium text-gray-600 flex justify-between mb-1">
              <span>Object Distance |u|</span>
              <span className="font-bold text-orange-600">{objectDist} cm</span>
            </label>
            <input type="range" min="5" max="150" value={objectDist} onChange={e => setObjectDist(+e.target.value)} className="w-full accent-orange-500" />
          </div>

          {/* Quick presets */}
          <div>
            <p className="text-xs font-medium text-gray-500 mb-2">Quick Positions:</p>
            <div className="flex flex-col gap-1">
              {[
                { label: "u = f (at F)", val: focalLength },
                { label: "u = 2f (at C)", val: focalLength * 2 },
                { label: "u = 3f", val: focalLength * 3 },
              ].map(({ label, val }) => (
                <button key={label} onClick={() => setObjectDist(Math.min(val, 150))}
                  className="text-xs py-1.5 px-2 bg-gray-100 hover:bg-blue-100 text-gray-700 rounded-md text-left transition">
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Diagram + Readings */}
        <div className="lg:col-span-3 flex flex-col gap-4">

          {/* SVG Ray Diagram */}
          <div className="bg-white rounded-xl shadow-sm border p-4 overflow-x-auto">
            <h3 className="font-semibold text-gray-700 mb-3 border-b pb-2">Ray Diagram</h3>
            <svg viewBox={`0 0 ${W} ${H}`} width="100%" className="rounded-lg" style={{ minWidth: 400, background: "#f8fafc" }}>

              {/* Principal axis */}
              <line x1="10" y1={AXIS_Y} x2={W - 10} y2={AXIS_Y} stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="6 4" />

              {/* Mirror shape */}
              {mirrorType === "concave" ? (
                <path d={`M ${MIRROR_X + 10} ${AXIS_Y - 80} Q ${MIRROR_X - 20} ${AXIS_Y} ${MIRROR_X + 10} ${AXIS_Y + 80}`}
                  stroke="#1d4ed8" strokeWidth="4" fill="none" strokeLinecap="round" />
              ) : (
                <path d={`M ${MIRROR_X - 10} ${AXIS_Y - 80} Q ${MIRROR_X + 20} ${AXIS_Y} ${MIRROR_X - 10} ${AXIS_Y + 80}`}
                  stroke="#d97706" strokeWidth="4" fill="none" strokeLinecap="round" />
              )}

              {/* Pole label */}
              <circle cx={MIRROR_X} cy={AXIS_Y} r="3" fill="#374151" />
              <text x={MIRROR_X + 4} y={AXIS_Y + 14} fontSize="10" fill="#374151" fontWeight="bold">P</text>

              {/* Focal point F */}
              {fX > 20 && fX < W - 20 && (
                <>
                  <circle cx={fX} cy={AXIS_Y} r="4" fill={mirrorType === "concave" ? "#ef4444" : "#f59e0b"} />
                  <text x={fX} y={AXIS_Y + 14} textAnchor="middle" fontSize="10" fill="#ef4444" fontWeight="bold">F</text>
                </>
              )}

              {/* Centre of curvature C */}
              {cX > 20 && cX < W - 20 && (
                <>
                  <circle cx={cX} cy={AXIS_Y} r="4" fill="#8b5cf6" />
                  <text x={cX} y={AXIS_Y + 14} textAnchor="middle" fontSize="10" fill="#8b5cf6" fontWeight="bold">C</text>
                </>
              )}

              {/* Object Arrow */}
              {objX > 20 && objX < W - 20 && (
                <g>
                  <line x1={objX} y1={AXIS_Y} x2={objX} y2={AXIS_Y - objHeight} stroke="#16a34a" strokeWidth="3" />
                  <polygon points={`${objX},${AXIS_Y - objHeight - 8} ${objX - 5},${AXIS_Y - objHeight + 2} ${objX + 5},${AXIS_Y - objHeight + 2}`} fill="#16a34a" />
                  <text x={objX} y={AXIS_Y + 14} textAnchor="middle" fontSize="10" fill="#16a34a" fontWeight="bold">O</text>
                </g>
              )}

              {/* Image Arrow */}
              {v !== Infinity && imgX > 10 && imgX < W - 10 && (
                <g opacity="0.85">
                  <line x1={imgX} y1={AXIS_Y} x2={imgX} y2={AXIS_Y - imgHeight} stroke="#dc2626" strokeWidth="3" strokeDasharray={isReal ? "none" : "5 3"} />
                  <polygon
                    points={`${imgX},${AXIS_Y - imgHeight - 8 * Math.sign(imgHeight)} ${imgX - 5},${AXIS_Y - imgHeight + 2 * Math.sign(imgHeight)} ${imgX + 5},${AXIS_Y - imgHeight + 2 * Math.sign(imgHeight)}`}
                    fill="#dc2626" opacity={isReal ? 1 : 0.6}
                  />
                  <text x={imgX} y={AXIS_Y + 14} textAnchor="middle" fontSize="10" fill="#dc2626" fontWeight="bold">I</text>
                </g>
              )}

              {/* Incident ray (parallel to axis → hits mirror → reflects through F for concave) */}
              {objX > 20 && objX < MIRROR_X && (
                <>
                  <line x1={objX} y1={AXIS_Y - objHeight} x2={MIRROR_X} y2={AXIS_Y - objHeight} stroke="#f59e0b" strokeWidth="1.5" markerEnd="url(#arrow)" opacity="0.7" />
                  {mirrorType === "concave" && fX > 10 && fX < W && (
                    <line x1={MIRROR_X} y1={AXIS_Y - objHeight} x2={fX} y2={AXIS_Y} stroke="#f59e0b" strokeWidth="1.5" opacity="0.7" />
                  )}
                </>
              )}

              {/* Legend */}
              <g transform={`translate(10, 12)`}>
                <rect width="130" height="56" rx="4" fill="white" opacity="0.85" />
                <circle cx="10" cy="10" r="4" fill="#16a34a" /><text x="18" y="14" fontSize="9" fill="#374151">Object</text>
                <circle cx="10" cy="25" r="4" fill="#dc2626" /><text x="18" y="29" fontSize="9" fill="#374151">Image {isReal ? "(Real)" : "(Virtual)"}</text>
                <circle cx="10" cy="40" r="4" fill="#ef4444" /><text x="18" y="44" fontSize="9" fill="#374151">Focal Point (F)</text>
                <circle cx="70" cy="40" r="4" fill="#8b5cf6" /><text x="78" y="44" fontSize="9" fill="#374151">Centre (C)</text>
              </g>
            </svg>
          </div>

          {/* Readings grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { label: "Object dist. (u)", value: `${u} cm`, color: "green" },
              { label: "Image dist. (v)", value: v === Infinity ? "∞" : `${v.toFixed(1)} cm`, color: "red" },
              { label: "Focal Length (f)", value: `${f} cm`, color: "blue" },
              { label: "Magnification (m)", value: magnification === null ? "—" : magnification.toFixed(2), color: "purple" },
            ].map(({ label, value, color }) => (
              <div key={label} className="bg-white rounded-xl border shadow-sm p-3">
                <p className="text-xs text-gray-500">{label}</p>
                <p className={`text-xl font-bold text-${color}-600 mt-1`}>{value}</p>
              </div>
            ))}
          </div>

          {/* Image nature */}
          <div className={`bg-white rounded-xl border shadow-sm p-4 flex items-center gap-4 ${isReal ? "border-l-4 border-l-red-400" : "border-l-4 border-l-amber-400"}`}>
            <div className="text-3xl">{isReal ? "🔴" : "🟡"}</div>
            <div>
              <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">Image Nature</p>
              <p className="text-lg font-bold text-gray-800">{imageNature}</p>
            </div>
            <div className="ml-auto font-mono text-sm bg-blue-50 border border-blue-200 text-blue-700 px-3 py-2 rounded-lg">
              1/f = 1/v + 1/u<br />
              <span className="text-xs">{`1/${f} = 1/${v === Infinity ? "∞" : v.toFixed(1)} + 1/${u}`}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HelpFocalLength;
