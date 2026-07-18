import React, { useState, useMemo } from "react";

const Bulb = ({ brightness, label, on, onToggle }) => {
  const glowSize = on ? Math.max(brightness * 80, 10) : 0;
  const bodyColor = on ? `hsl(45, 100%, ${30 + brightness * 50}%)` : "#9ca3af";
  const glowColor = on ? `rgba(255, 220, 50, ${brightness * 0.7})` : "transparent";

  return (
    <div className="flex flex-col items-center gap-1 cursor-pointer select-none" onClick={onToggle}>
      {/* Glow effect */}
      <div className="relative flex items-center justify-center" style={{ width: 64, height: 64 }}>
        <div className="absolute rounded-full transition-all duration-300"
          style={{ width: glowSize, height: glowSize, backgroundColor: glowColor, filter: "blur(12px)" }} />
        <svg width="48" height="56" viewBox="0 0 48 56">
          {/* Bulb glass */}
          <ellipse cx="24" cy="22" rx="18" ry="20" fill={bodyColor} opacity="0.9" />
          {/* Highlight */}
          {on && <ellipse cx="18" cy="14" rx="5" ry="7" fill="white" opacity="0.4" />}
          {/* Base segments */}
          <rect x="16" y="40" width="16" height="5" rx="1" fill="#6b7280" />
          <rect x="17" y="45" width="14" height="5" rx="1" fill="#4b5563" />
          <rect x="18" y="50" width="12" height="4" rx="1" fill="#374151" />
          {/* Filament */}
          {on && <path d="M20 30 Q24 24 28 30" stroke="white" strokeWidth="1.5" fill="none" opacity="0.8"/>}
        </svg>
      </div>
      <span className="text-xs font-bold text-gray-600">{label}</span>
      <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${on ? "bg-yellow-100 text-yellow-700" : "bg-gray-200 text-gray-500"}`}>
        {on ? "ON" : "OFF"}
      </span>
    </div>
  );
};

const Battery = ({ voltage }) => (
  <div className="flex flex-col items-center gap-1">
    <svg width="36" height="64" viewBox="0 0 36 64">
      <rect x="8" y="4" width="20" height="4" rx="2" fill="#6b7280" />
      <rect x="4" y="8" width="28" height="48" rx="3" fill="#1d4ed8" />
      <rect x="8" y="12" width="20" height="8" rx="1" fill="#3b82f6" />
      {[0,1,2,3].map(i => <rect key={i} x="8" y={24+i*6} width="20" height="4" rx="1" fill="#2563eb" />)}
      <text x="18" y="58" textAnchor="middle" fontSize="8" fill="#93c5fd" fontWeight="bold">{voltage}V</text>
    </svg>
    <span className="text-xs font-bold text-blue-700">Battery</span>
  </div>
);

const Wire = ({ direction = "h", length = 60, color = "#374151" }) => {
  if (direction === "h") return <div style={{ width: length, height: 3, backgroundColor: color, borderRadius: 2 }} />;
  return <div style={{ width: 3, height: length, backgroundColor: color, borderRadius: 2 }} />;
};

const HelpSeriesParallelCircuits = () => {
  const [mode, setMode] = useState("series");
  const [voltage, setVoltage] = useState(9);
  const [r1, setR1] = useState(10);
  const [r2, setR2] = useState(10);
  const [r3, setR3] = useState(10);
  const [bulbOn, setBulbOn] = useState([true, true, true]);

  const toggleBulb = (i) => {
    const newBulbs = [...bulbOn];
    newBulbs[i] = !newBulbs[i];
    setBulbOn(newBulbs);
  };

  const resistors = [r1, r2, r3];
  const activeResistors = resistors.filter((_, i) => bulbOn[i]);

  const calc = useMemo(() => {
    if (mode === "series") {
      const circuitBroken = activeResistors.length < 3 || bulbOn.some(b => !b);
      const rTotal = bulbOn.reduce((sum, on, i) => sum + (on ? resistors[i] : Infinity), 0);
      const iTotal = circuitBroken ? 0 : voltage / rTotal;
      return {
        rTotal: rTotal === Infinity ? "∞ (Open)" : rTotal.toFixed(1),
        iTotal: iTotal.toFixed(3),
        voltages: resistors.map((r, i) => (bulbOn[i] ? (iTotal * r).toFixed(2) : "0.00")),
        currents: resistors.map(() => iTotal.toFixed(3)),
        brightness: resistors.map((_, i) => bulbOn[i] ? Math.min(iTotal / (voltage / 30) , 1) : 0),
      };
    } else {
      // Parallel
      const rTotal = activeResistors.length === 0 ? Infinity :
        1 / activeResistors.reduce((sum, r) => sum + 1/r, 0);
      const iTotal = rTotal === Infinity ? 0 : voltage / rTotal;
      const branchCurrents = resistors.map((r, i) => bulbOn[i] ? voltage / r : 0);
      return {
        rTotal: rTotal === Infinity ? "∞" : rTotal.toFixed(2),
        iTotal: iTotal.toFixed(3),
        voltages: resistors.map((_, i) => bulbOn[i] ? voltage.toFixed(2) : "0.00"),
        currents: branchCurrents.map(c => c.toFixed(3)),
        brightness: branchCurrents.map(c => Math.min(c / (voltage / 10), 1)),
      };
    }
  }, [mode, voltage, r1, r2, r3, bulbOn]);

  const wireColor = "#1e3a5f";
  const bulbLabels = ["Bulb 1", "Bulb 2", "Bulb 3"];

  return (
    <div className="p-6 rounded-lg max-w-4xl mx-auto border border-gray-200">
      <h2 className="text-2xl font-bold text-center mb-6 text-gray-800">Circuit Simulator</h2>

      {/* Mode Switcher */}
      <div className="flex justify-center gap-4 mb-8">
        {["series", "parallel"].map(m => (
          <button key={m} onClick={() => { setMode(m); setBulbOn([true, true, true]); }}
            className={`px-6 py-2 rounded-full font-bold transition-all ${mode === m ? "bg-blue-600 text-white shadow-md" : "bg-white border text-gray-600 hover:"}`}>
            {m === "series" ? "⚡ Series Circuit" : "🔀 Parallel Circuit"}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Circuit Diagram */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border p-6">
          <h3 className="font-semibold text-gray-700 mb-4 border-b pb-2">
            {mode === "series" ? "Series Circuit" : "Parallel Circuit"} Diagram
            <span className="ml-2 text-xs text-gray-400">(Click bulbs to toggle ON/OFF)</span>
          </h3>

          {mode === "series" ? (
            /* ---- SERIES LAYOUT ---- */
            <div className="flex flex-col items-center gap-4 py-4">
              {/* Top wire */}
              <div className="flex items-center gap-0">
                <Wire direction="h" length={40} color={wireColor} />
                <Bulb brightness={calc.brightness[0]} label={bulbLabels[0]} on={bulbOn[0]} onToggle={() => toggleBulb(0)} />
                <Wire direction="h" length={20} color={wireColor} />
                <Bulb brightness={calc.brightness[1]} label={bulbLabels[1]} on={bulbOn[1]} onToggle={() => toggleBulb(1)} />
                <Wire direction="h" length={20} color={wireColor} />
                <Bulb brightness={calc.brightness[2]} label={bulbLabels[2]} on={bulbOn[2]} onToggle={() => toggleBulb(2)} />
                <Wire direction="h" length={40} color={wireColor} />
              </div>
              {/* Battery row */}
              <div className="flex items-center gap-2">
                <Wire direction="v" length={24} color={wireColor} />
                <div className="flex-1 flex justify-center">
                  <Battery voltage={voltage} />
                </div>
                <Wire direction="v" length={24} color={wireColor} />
              </div>
              {/* Bottom wire */}
              <Wire direction="h" length={380} color={wireColor} />

              {/* Status banner */}
              {bulbOn.some(b => !b) && (
                <div className="mt-2 bg-red-50 border border-red-200 text-red-700 px-4 py-2 rounded-lg text-sm font-semibold">
                  ⚠️ Circuit broken — all bulbs are off!
                </div>
              )}
            </div>
          ) : (
            /* ---- PARALLEL LAYOUT ---- */
            <div className="flex flex-col items-center gap-2 py-4">
              <div className="flex items-start gap-0 w-full max-w-4xl">
                {/* Left rail */}
                <div className="flex flex-col items-center">
                  <Wire direction="v" length={20} color={wireColor}/>
                  <Battery voltage={voltage} />
                  <Wire direction="v" length={20} color={wireColor}/>
                </div>
                <Wire direction="h" length={30} color={wireColor} />

                {/* Branches */}
                <div className="flex gap-4">
                  {[0,1,2].map(i => (
                    <div key={i} className="flex flex-col items-center">
                      <Wire direction="v" length={24} color={wireColor}/>
                      <Bulb brightness={calc.brightness[i]} label={bulbLabels[i]} on={bulbOn[i]} onToggle={() => toggleBulb(i)} />
                      <Wire direction="v" length={24} color={wireColor}/>
                    </div>
                  ))}
                </div>

                <Wire direction="h" length={30} color={wireColor} />
              </div>
              
              {/* Top and bottom crossbars */}
              <div className="flex justify-center w-full max-w-4xl mt-2 gap-2 text-xs text-gray-500">
                <div className="h-0.5 w-full bg-gray-300 self-center"></div>
                <span className="whitespace-nowrap">Common rails</span>
                <div className="h-0.5 w-full bg-gray-300 self-center"></div>
              </div>
            </div>
          )}
        </div>

        {/* Controls & Readings */}
        <div className="flex flex-col gap-4">
          {/* Sliders */}
          <div className="bg-white rounded-xl shadow-sm border p-4">
            <h3 className="font-semibold text-gray-700 mb-3 border-b pb-2">Controls</h3>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-600 flex justify-between">
                  <span>Battery Voltage</span><span className="text-blue-600 font-bold">{voltage}V</span>
                </label>
                <input type="range" min="1" max="24" value={voltage} onChange={e => setVoltage(+e.target.value)} className="w-full mt-1 accent-blue-600" />
              </div>
              {[["R₁ (Bulb 1)", r1, setR1], ["R₂ (Bulb 2)", r2, setR2], ["R₃ (Bulb 3)", r3, setR3]].map(([label, val, setter], i) => (
                <div key={i}>
                  <label className="text-sm font-medium text-gray-600 flex justify-between">
                    <span>{label}</span><span className="text-orange-600 font-bold">{val}Ω</span>
                  </label>
                  <input type="range" min="5" max="50" value={val} onChange={e => setter(+e.target.value)} className="w-full mt-1 accent-orange-500" />
                </div>
              ))}
            </div>
          </div>

          {/* Meter Readings */}
          <div className="bg-white rounded-xl shadow-sm border p-4">
            <h3 className="font-semibold text-gray-700 mb-3 border-b pb-2">📟 Meter Readings</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between bg-blue-50 px-3 py-2 rounded-lg">
                <span className="text-gray-600">Total Resistance</span>
                <span className="font-bold text-blue-700">{calc.rTotal} Ω</span>
              </div>
              <div className="flex justify-between px-3 py-2 rounded-lg">
                <span className="text-gray-600">Total Current</span>
                <span className="font-bold text-green-700">{calc.iTotal} A</span>
              </div>
              {bulbLabels.map((label, i) => (
                <div key={i} className="space-y-1">
                  <div className="flex justify-between bg-yellow-50 px-3 py-1 rounded">
                    <span className="text-gray-600">{label} Voltage</span>
                    <span className="font-bold text-yellow-700">{calc.voltages[i]} V</span>
                  </div>
                  <div className="flex justify-between bg-orange-50 px-3 py-1 rounded">
                    <span className="text-gray-600">{label} Current</span>
                    <span className="font-bold text-orange-700">{calc.currents[i]} A</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HelpSeriesParallelCircuits;
