import React, { useState } from "react";

const HelpAcidBaseIndicators = () => {
  const [selectedSolution, setSelectedSolution] = useState("");
  const [selectedIndicator, setSelectedIndicator] = useState("");
  const [beakerColor, setBeakerColor] = useState("bg-blue-50/50"); // initial clear water
  const [message, setMessage] = useState("Select a solution and an indicator to observe the reaction.");

  const solutions = [
    { id: "hcl", name: "Hydrochloric Acid (HCl)", type: "acid" },
    { id: "lemon", name: "Lemon Juice", type: "acid" },
    { id: "water", name: "Distilled Water", type: "neutral" },
    { id: "naoh", name: "Sodium Hydroxide (NaOH)", type: "base" },
    { id: "soap", name: "Soap Solution", type: "base" },
  ];

  const indicators = [
    { id: "litmus_blue", name: "Blue Litmus Solution" },
    { id: "litmus_red", name: "Red Litmus Solution" },
    { id: "phenolphthalein", name: "Phenolphthalein" },
    { id: "methyl_orange", name: "Methyl Orange" },
    { id: "turmeric", name: "Turmeric Solution" },
  ];

  const applyTest = () => {
    if (!selectedSolution || !selectedIndicator) return;

    const solution = solutions.find(s => s.id === selectedSolution);
    const indicator = selectedIndicator;

    let color = "bg-blue-50/50";
    let textMsg = "";

    // Determine the color based on the combination
    if (indicator === "litmus_blue") {
      if (solution.type === "acid") { color = "bg-red-500/60"; textMsg = "Blue Litmus turns Red in Acid."; }
      else { color = "bg-blue-600/60"; textMsg = "Blue Litmus remains Blue."; }
    } 
    else if (indicator === "litmus_red") {
      if (solution.type === "base") { color = "bg-blue-600/60"; textMsg = "Red Litmus turns Blue in Base."; }
      else { color = "bg-red-500/60"; textMsg = "Red Litmus remains Red."; }
    }
    else if (indicator === "phenolphthalein") {
      if (solution.type === "base") { color = "bg-pink-500/70"; textMsg = "Phenolphthalein turns Pink in Base."; }
      else { color = "bg-gray-100/50"; textMsg = "Phenolphthalein remains Colorless."; }
    }
    else if (indicator === "methyl_orange") {
      if (solution.type === "acid") { color = "bg-red-600/70"; textMsg = "Methyl Orange turns Red in Acid."; }
      else if (solution.type === "base") { color = "bg-yellow-400/80"; textMsg = "Methyl Orange turns Yellow in Base."; }
      else { color = "bg-orange-500/60"; textMsg = "Methyl Orange remains Orange in neutral."; }
    }
    else if (indicator === "turmeric") {
      if (solution.type === "base") { color = "bg-red-700/80"; textMsg = "Turmeric turns deep Red in Base."; }
      else { color = "bg-yellow-500/70"; textMsg = "Turmeric remains Yellow."; }
    }

    setBeakerColor(color);
    setMessage(`Result: ${textMsg}`);
  };

  const reset = () => {
    setSelectedSolution("");
    setSelectedIndicator("");
    setBeakerColor("bg-blue-50/50");
    setMessage("Select a solution and an indicator to observe the reaction.");
  };

  return (
    <div className="p-6 rounded-lg max-w-4xl mx-auto border border-gray-200">
      <h2 className="text-2xl font-bold text-center mb-6 text-gray-800">Acid-Base Indicator Simulator</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
        
        {/* Controls */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold mb-4 border-b pb-2">Control Panel</h3>
          
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">1. Select a Solution (in beaker)</label>
            <select 
              value={selectedSolution} 
              onChange={(e) => { setSelectedSolution(e.target.value); setBeakerColor("bg-blue-50/50"); setMessage("Ready to test."); }}
              className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">-- Choose Solution --</option>
              {solutions.map(s => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>
          
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">2. Select an Indicator</label>
            <div className="space-y-2">
              {indicators.map(ind => (
                <label key={ind.id} className={`block p-2 rounded-md border cursor-pointer transition ${selectedIndicator === ind.id ? 'bg-orange-50 border-orange-500' : 'hover:border-gray-200'}`}>
                  <input 
                    type="radio" 
                    name="indicator" 
                    value={ind.id} 
                    checked={selectedIndicator === ind.id}
                    onChange={(e) => { setSelectedIndicator(e.target.value); setBeakerColor("bg-blue-50/50"); setMessage("Ready to test."); }}
                    className="hidden"
                  />
                  <span className="font-medium text-gray-800 text-sm">{ind.name}</span>
                </label>
              ))}
            </div>
          </div>
          
          <div className="flex gap-2">
            <button 
              onClick={applyTest}
              disabled={!selectedSolution || !selectedIndicator}
              className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md font-bold hover:bg-blue-700 transition disabled:opacity-50"
            >
              Add Indicator Drops
            </button>
            <button 
              onClick={reset}
              className="bg-gray-200 text-gray-800 py-2 px-4 rounded-md font-bold hover:bg-gray-300 transition"
            >
              Reset
            </button>
          </div>
        </div>

        {/* Visual Lab */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col items-center justify-between">
          <h3 className="text-lg font-semibold mb-4 w-full text-left border-b pb-2">Virtual Beaker</h3>
          
          <div className="flex-1 flex items-center justify-center py-8">
            <div className="relative">
              {/* Pipette (shows when ready to test) */}
              {selectedIndicator && selectedSolution && message === "Ready to test." && (
                <div className="absolute -top-12 left-1/2 transform -translate-x-1/2 animate-bounce">
                  <div className="w-2 h-10 bg-gray-300 rounded-full"></div>
                  <div className="w-4 h-4 bg-orange-400 rounded-full absolute -bottom-2 -left-1"></div>
                </div>
              )}

              {/* Beaker */}
              <div className="w-32 h-40 border-4 border-t-0 border-gray-300 rounded-b-3xl relative overflow-hidden /50 shadow-inner">
                {selectedSolution ? (
                  <div className={`absolute bottom-0 w-full h-3/4 transition-colors duration-1000 ${beakerColor}`}>
                    {/* Solution level line */}
                    <div className="w-full h-1 bg-white/30 absolute top-0"></div>
                  </div>
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-gray-300 text-sm font-medium">Empty</span>
                  </div>
                )}
              </div>
              
              {/* Beaker Label */}
              <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 w-40 text-center">
                <span className="bg-white px-2 py-1 text-xs font-bold border rounded shadow-sm">
                  {selectedSolution ? solutions.find(s => s.id === selectedSolution).name : "Beaker"}
                </span>
              </div>
            </div>
          </div>
          
          <div className="mt-8 w-full">
            <p className="text-center font-medium text-lg text-gray-800 min-h-[3rem] p-3 rounded bg-blue-50 border border-blue-100">
              {message}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HelpAcidBaseIndicators;
