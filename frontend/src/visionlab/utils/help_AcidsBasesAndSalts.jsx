import React, { useState, useEffect } from "react";

const HelpAcidsBasesAndSalts = () => {
  const [acidLevel, setAcidLevel] = useState(10); // starting with 10 units of acid
  const [baseAdded, setBaseAdded] = useState(0); // units of base added
  const [indicatorAdded, setIndicatorAdded] = useState(false);
  const [temperature, setTemperature] = useState(25); // Celsius
  const [message, setMessage] = useState("Step 1: Add Phenolphthalein indicator to the Hydrochloric Acid.");
  
  const [isPouring, setIsPouring] = useState(false);

  // Maximum base needed for perfect neutralization is equal to starting acid
  const totalNeeded = 10;

  const handleAddIndicator = () => {
    setIndicatorAdded(true);
    setMessage("Step 2: Indicator added. Slowly add Sodium Hydroxide (Base) to neutralize the acid.");
  };

  const handleAddBase = () => {
    if (!indicatorAdded) {
      setMessage("❌ Wait! Add the indicator first so you can see the color change.");
      return;
    }

    if (baseAdded >= totalNeeded + 2) {
      setMessage("⚠️ You have added too much base! The solution is now strongly basic.");
      return;
    }

    setIsPouring(true);
    
    setTimeout(() => {
      setBaseAdded(prev => prev + 1);
      setTemperature(prev => prev + 0.5); // temperature rises (exothermic)
      setIsPouring(false);
    }, 500);
  };

  const reset = () => {
    setBaseAdded(0);
    setIndicatorAdded(false);
    setTemperature(25);
    setMessage("Step 1: Add Phenolphthalein indicator to the Hydrochloric Acid.");
  };

  // Determine solution color based on base added (titration logic)
  const getSolutionColor = () => {
    if (!indicatorAdded) return "bg-gray-100/50"; // clear
    if (baseAdded < totalNeeded) return "bg-gray-100/50"; // still acidic, phenolphthalein is clear
    if (baseAdded === totalNeeded) return "bg-pink-300/60"; // perfect neutralization endpoint (faint pink)
    return "bg-pink-600/80"; // overshot, strongly basic (deep pink)
  };

  // Update messages based on titration progress
  useEffect(() => {
    if (!indicatorAdded) return;
    if (isPouring) return;

    if (baseAdded > 0 && baseAdded < totalNeeded) {
      setMessage(`Adding base... Solution is still acidic. (Base added: ${baseAdded} drops)`);
    } else if (baseAdded === totalNeeded) {
      setMessage(`🎉 PERFECT NEUTRALIZATION! Salt (NaCl) and Water are formed. The indicator turned faint pink.`);
    } else if (baseAdded > totalNeeded) {
      setMessage(`⚠️ The solution is now basic. You added too much base!`);
    }
  }, [baseAdded, indicatorAdded, isPouring]);

  return (
    <div className="p-6 rounded-lg max-w-4xl mx-auto border border-gray-200">
      <h2 className="text-2xl font-bold text-center mb-6 text-gray-800">Neutralization Reaction Simulator</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 mb-8">
        
        {/* Controls Panel */}
        <div className="md:col-span-4 bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-semibold mb-4 border-b pb-2">Lab Controls</h3>
            
            <button 
              onClick={handleAddIndicator}
              disabled={indicatorAdded || isPouring}
              className="w-full mb-4 bg-purple-100 text-purple-800 border border-purple-300 py-3 px-4 rounded-md font-bold hover:bg-purple-200 transition disabled:opacity-50"
            >
              {indicatorAdded ? "Indicator Added ✓" : "1. Add Phenolphthalein"}
            </button>

            <button 
              onClick={handleAddBase}
              disabled={!indicatorAdded || isPouring}
              className="w-full bg-blue-600 text-white py-3 px-4 rounded-md font-bold hover:bg-blue-700 transition disabled:opacity-50 relative overflow-hidden"
            >
              2. Add 1 Drop Base (NaOH)
            </button>
          </div>
          
          <div className="mt-8">
            <button 
              onClick={reset}
              disabled={isPouring}
              className="w-full bg-gray-200 text-gray-800 py-2 px-4 rounded-md font-bold hover:bg-gray-300 transition disabled:opacity-50"
            >
              Reset Experiment
            </button>
          </div>
        </div>

        {/* Visual Lab Area */}
        <div className="md:col-span-8 bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col items-center">
          <h3 className="text-lg font-semibold mb-4 w-full text-left border-b pb-2">Virtual Flask</h3>
          
          <div className="flex-1 w-full flex items-center justify-around py-8">
            
            {/* Thermometer */}
            <div className="flex flex-col items-center">
              <div className="text-sm font-bold text-gray-500 mb-2">Temp (°C)</div>
              <div className="relative w-8 h-48 bg-gray-200 rounded-t-full rounded-b-3xl border-2 border-gray-400 overflow-hidden flex flex-col justify-end">
                {/* Red mercury */}
                <div 
                  className="w-full bg-red-500 transition-all duration-500"
                  style={{ height: `${(temperature / 50) * 100}%` }}
                ></div>
                {/* Tick marks */}
                <div className="absolute inset-0 flex flex-col justify-between py-2">
                  {[...Array(6)].map((_, i) => (
                    <div key={i} className="w-full h-px bg-black/20"></div>
                  ))}
                </div>
              </div>
              <div className="w-12 h-12 bg-red-500 rounded-full -mt-4 border-2 border-gray-400 z-10 shadow-inner flex items-center justify-center">
                <span className="text-xs text-white font-bold">{temperature.toFixed(1)}°</span>
              </div>
            </div>

            {/* Titration Flask */}
            <div className="relative flex flex-col items-center justify-end w-48 h-64 mt-12">
              
              {/* Dropper Animation */}
              {isPouring && (
                <div className="absolute -top-16 left-1/2 transform -translate-x-1/2 flex flex-col items-center">
                  <div className="w-2 h-12 bg-gray-300 rounded-b-full shadow"></div>
                  <div className="w-3 h-3 bg-blue-200 rounded-full mt-2 animate-bounce"></div>
                </div>
              )}

              {/* Conical Flask Shape using CSS clip-path or borders */}
              <div className="relative w-full h-full flex flex-col items-center justify-end z-10">
                <div className="w-12 h-16 border-l-4 border-r-4 border-white bg-white/10 backdrop-blur-sm z-20 shadow-[-2px_0_5px_rgba(0,0,0,0.1),2px_0_5px_rgba(0,0,0,0.1)]"></div>
                <div 
                  className="w-48 h-32 border-b-8 border-l-4 border-r-4 border-white bg-white/10 backdrop-blur-sm z-20 rounded-b-2xl shadow-[0_5px_15px_rgba(0,0,0,0.1)] relative overflow-hidden"
                  style={{ clipPath: 'polygon(38% 0%, 62% 0%, 100% 100%, 0% 100%)' }}
                >
                  {/* Liquid inside */}
                  <div className={`absolute bottom-0 w-full transition-all duration-1000 ${getSolutionColor()}`} 
                       style={{ height: `${40 + (baseAdded * 3)}%` }}>
                    <div className="w-full h-1 bg-white/40 absolute top-0"></div>
                  </div>
                </div>
              </div>
              
              <div className="absolute -bottom-8 font-mono font-bold text-gray-700 bg-gray-100 px-3 py-1 rounded shadow-sm">
                HCl + {baseAdded} NaOH
              </div>
            </div>

          </div>
          
          <div className="mt-8 w-full min-h-[4rem]">
            <div className={`p-4 rounded-lg border transition-all text-center font-medium ${
              message.includes('🎉') ? 'border-green-300 text-green-800 shadow-[0_0_15px_rgba(74,222,128,0.3)]' : 
              message.includes('❌') || message.includes('⚠️') ? 'bg-red-50 border-red-300 text-red-800' : 
              'bg-blue-50 border-blue-200 text-blue-800'
            }`}>
              {message}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HelpAcidsBasesAndSalts;
