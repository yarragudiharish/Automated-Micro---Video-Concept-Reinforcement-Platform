import React, { useState } from "react";

const MATERIALS = [
  { name: "Iron Ball", mass: 312, volume: 40, color: "#6b7280", shape: "sphere", density: 7.8 },
  { name: "Wood Block", mass: 60, volume: 120, color: "#92400e", shape: "cube", density: 0.5 },
  { name: "Aluminum Cube", mass: 135, volume: 50, color: "#9ca3af", shape: "cube", density: 2.7 },
  { name: "Copper Cylinder", mass: 445, volume: 50, color: "#b45309", shape: "sphere", density: 8.9 },
  { name: "Glass Marble", mass: 63, volume: 25, color: "#60a5fa", shape: "sphere", density: 2.5 },
];

const HelpDensityDetermination = () => {
  const [selected, setSelected] = useState(MATERIALS[0]);
  const [isSubmerged, setIsSubmerged] = useState(false);
  const [showResult, setShowResult] = useState(false);

  const INITIAL_WATER = 200; // mL
  const finalWater = INITIAL_WATER + selected.volume;
  const calculatedDensity = (selected.mass / selected.volume).toFixed(2);
  const floats = selected.density < 1;

  const handleSelect = (mat) => {
    setSelected(mat);
    setIsSubmerged(false);
    setShowResult(false);
  };

  const handleSubmerge = () => {
    setIsSubmerged(true);
    setTimeout(() => setShowResult(true), 800);
  };

  // Water level bar height in px (max 200px for 400mL max)
  const PX_PER_ML = 0.5;
  const initialBarH = INITIAL_WATER * PX_PER_ML;
  const finalBarH = finalWater * PX_PER_ML;
  const currentBarH = isSubmerged ? finalBarH : initialBarH;

  return (
    <div className="p-6 rounded-lg w-full max-w-4xl mx-auto border border-gray-200">
      <h2 className="text-2xl font-bold text-center mb-6 text-gray-800">Density Lab — Water Displacement Method</h2>

      {/* Material selector */}
      <div className="mb-6">
        <h3 className="font-semibold text-gray-700 mb-3">1. Choose a solid object:</h3>
        <div className="flex flex-wrap gap-3">
          {MATERIALS.map(mat => (
            <button key={mat.name} onClick={() => handleSelect(mat)}
              className={`px-4 py-2 rounded-lg font-medium border transition-all ${selected.name === mat.name ? "border-blue-500 bg-blue-50 ring-2 ring-blue-200" : "bg-white border-gray-200 hover:"}`}>
              <span className="inline-block w-3 h-3 rounded-full mr-2" style={{ background: mat.color }}></span>
              {mat.name}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">

        {/* Virtual Lab Bench */}
        <div className="md:col-span-7 bg-white rounded-xl shadow-sm border p-6">
          <h3 className="font-semibold text-gray-700 mb-4 border-b pb-2">Virtual Lab Bench</h3>

          <div className="flex items-end justify-around gap-4">

            {/* Balance / Object */}
            <div className="flex flex-col items-center gap-2">
              <p className="text-sm font-semibold text-gray-500">Balance</p>

              {/* Balance tray */}
              <div className="relative flex flex-col items-center">
                {/* Object on balance */}
                <div className="mb-2 flex flex-col items-center">
                  {selected.shape === "sphere" ? (
                    <div className="w-14 h-14 rounded-full shadow-md border-2 border-gray-300 flex items-center justify-center" style={{ background: selected.color }}>
                      <span className="text-white text-xs font-bold">{selected.mass}g</span>
                    </div>
                  ) : (
                    <div className="w-16 h-12 rounded-md shadow-md border-2 border-gray-300 flex items-center justify-center" style={{ background: selected.color }}>
                      <span className="text-white text-xs font-bold">{selected.mass}g</span>
                    </div>
                  )}
                </div>

                {/* Tray */}
                <div className="w-28 h-3 bg-gray-400 rounded-full shadow"></div>
                {/* Stem */}
                <div className="w-1.5 h-12 0"></div>
                {/* Base */}
                <div className="w-20 h-3 bg-gray-600 rounded"></div>
              </div>

              <div className="bg-gray-100 border rounded-lg px-3 py-2 text-center">
                <p className="text-xs text-gray-500">Mass (m)</p>
                <p className="text-xl font-bold text-blue-700">{selected.mass} g</p>
              </div>
            </div>

            {/* Measuring Cylinder */}
            <div className="flex flex-col items-center gap-2">
              <p className="text-sm font-semibold text-gray-500">Measuring Cylinder</p>

              <div className="relative flex flex-col items-end" style={{ width: 80, height: 220 }}>
                {/* Cylinder body */}
                <div className="absolute bottom-0 left-0 right-0" style={{ height: 220, border: "3px solid #94a3b8", borderRadius: "0 0 8px 8px", borderTop: "none", overflow: "hidden", background: "#f8fafc" }}>

                  {/* Water fill */}
                  <div className="absolute bottom-0 left-0 right-0 transition-all duration-700"
                    style={{ height: currentBarH, background: "linear-gradient(to top, #3b82f6aa, #93c5fdaa)" }}>

                    {/* Object in water */}
                    {isSubmerged && !floats && (
                      <div className="absolute bottom-2 left-1/2 -translate-x-1/2">
                        {selected.shape === "sphere"
                          ? <div className="w-8 h-8 rounded-full border border-white/50" style={{ background: selected.color }}></div>
                          : <div className="w-10 h-7 rounded border border-white/50" style={{ background: selected.color }}></div>
                        }
                      </div>
                    )}

                    {/* Floating object */}
                    {isSubmerged && floats && (
                      <div className="absolute left-1/2 -translate-x-1/2" style={{ top: -14 }}>
                        <div className="w-10 h-7 rounded border-2 border-gray-300" style={{ background: selected.color }}></div>
                      </div>
                    )}
                  </div>

                  {/* Water level markings */}
                  {[100, 150, 200, 250, 300, 350, 400].map(ml => (
                    <div key={ml} className="absolute right-0 flex items-center" style={{ bottom: ml * PX_PER_ML - 1 }}>
                      <div className="w-2 h-px bg-gray-400"></div>
                      <span className="text-[9px] text-gray-500 ml-1 translate-x-1">{ml}</span>
                    </div>
                  ))}
                </div>

                {/* mL label */}
                <span className="absolute -right-7 top-2 text-[10px] text-gray-400 rotate-90">mL</span>
              </div>

              {/* Water level readings */}
              <div className="flex gap-2 text-center text-xs">
                <div className="bg-gray-100 border rounded px-2 py-1">
                  <p className="text-gray-500">Initial</p>
                  <p className="font-bold text-gray-800">{INITIAL_WATER} mL</p>
                </div>
                <div className={`border rounded px-2 py-1 transition-all ${isSubmerged ? "bg-blue-50 border-blue-300" : "bg-gray-100"}`}>
                  <p className="text-gray-500">Final</p>
                  <p className="font-bold text-blue-700">{isSubmerged ? finalWater : "?"} mL</p>
                </div>
              </div>
            </div>
          </div>

          {/* Submerge Button */}
          <div className="mt-6 flex justify-center">
            <button onClick={handleSubmerge} disabled={isSubmerged}
              className="px-8 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition disabled:opacity-50 shadow-md">
              {isSubmerged ? (floats ? "🪵 Object is Floating!" : "✅ Object Submerged!") : "💧 Submerge Object in Water"}
            </button>
          </div>
        </div>

        {/* Calculations Panel */}
        <div className="md:col-span-5 flex flex-col gap-4">
          <div className="bg-white rounded-xl shadow-sm border p-5">
            <h3 className="font-semibold text-gray-700 mb-4 border-b pb-2">📟 Calculations</h3>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between px-3 py-2 rounded">
                <span className="text-gray-600">Mass (m)</span>
                <span className="font-bold">{selected.mass} g</span>
              </div>
              <div className="flex justify-between bg-blue-50 px-3 py-2 rounded">
                <span className="text-gray-600">V_initial</span>
                <span className="font-bold">{INITIAL_WATER} mL</span>
              </div>
              <div className={`flex justify-between px-3 py-2 rounded transition-all ${isSubmerged ? "bg-blue-50" : "bg-gray-100 opacity-60"}`}>
                <span className="text-gray-600">V_final</span>
                <span className="font-bold">{isSubmerged ? finalWater : "—"} mL</span>
              </div>
              <div className={`flex justify-between px-3 py-2 rounded border transition-all ${showResult ? "bg-orange-50 border-orange-200" : "bg-gray-100 opacity-60"}`}>
                <span className="text-gray-600">Volume (V = V_f − V_i)</span>
                <span className="font-bold text-orange-600">{showResult ? `${selected.volume} cm³` : "—"}</span>
              </div>
              <div className={`flex justify-between px-3 py-2 rounded border-2 transition-all ${showResult ? "border-green-300" : "bg-gray-100 opacity-60 border-transparent"}`}>
                <span className="text-gray-700 font-semibold">Density ρ = m/V</span>
                <span className="font-bold text-green-700 text-lg">{showResult ? `${calculatedDensity} g/cm³` : "—"}</span>
              </div>
            </div>
          </div>

          {showResult && (
            <div className="bg-white rounded-xl shadow-sm border p-5">
              <h3 className="font-semibold text-gray-700 mb-3 border-b pb-2">✅ Verification</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Your Result</span>
                  <span className="font-bold text-green-700">{calculatedDensity} g/cm³</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Known Density</span>
                  <span className="font-bold text-blue-700">{selected.density} g/cm³</span>
                </div>
                <div className={`mt-2 p-2 rounded text-center font-semibold text-sm ${floats ? "bg-amber-50 text-amber-700 border border-amber-200" : "text-green-700 border border-green-200"}`}>
                  {floats ? "🪵 Density < 1 g/cm³ → This object FLOATS on water!" : "⚓ Density > 1 g/cm³ → This object SINKS in water!"}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default HelpDensityDetermination;
