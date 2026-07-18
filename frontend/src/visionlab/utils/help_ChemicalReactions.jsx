import React, { useState, useEffect } from "react";

const HelpChemicalReactions = () => {
  const [reactantA, setReactantA] = useState("");
  const [reactantB, setReactantB] = useState("");
  const [reactionResult, setReactionResult] = useState(null);
  const [isReacting, setIsReacting] = useState(false);

  const combinations = {
    "Hydrogen+Oxygen": {
      result: "Water (H₂O)",
      type: "Combination",
      color: "bg-blue-300",
      observation: "A clear liquid is formed with a small pop sound.",
    },
    "Zinc+Hydrochloric Acid": {
      result: "Zinc Chloride + Hydrogen Gas",
      type: "Displacement",
      color: "bg-gray-200",
      observation: "Bubbles of hydrogen gas are vigorously evolved.",
    },
    "Silver Nitrate+Sodium Chloride": {
      result: "Silver Chloride (Precipitate) + Sodium Nitrate",
      type: "Double Displacement",
      color: "bg-white",
      observation: "A thick white precipitate is immediately formed.",
    },
    "Calcium Carbonate+Heat": {
      result: "Calcium Oxide + Carbon Dioxide",
      type: "Decomposition",
      color: "bg-gray-100",
      observation: "Gas is evolved which turns lime water milky.",
    }
  };

  const handleReact = () => {
    if (!reactantA || !reactantB) return;
    
    setIsReacting(true);
    setReactionResult(null);

    setTimeout(() => {
      const key1 = `${reactantA}+${reactantB}`;
      const key2 = `${reactantB}+${reactantA}`;
      
      const reaction = combinations[key1] || combinations[key2];
      
      if (reaction) {
        setReactionResult(reaction);
      } else {
        setReactionResult({
          result: "No reaction or unknown product",
          type: "None",
          color: "bg-yellow-100",
          observation: "Nothing happens. The reactants just mix without reacting.",
        });
      }
      setIsReacting(false);
    }, 1500);
  };

  const reset = () => {
    setReactantA("");
    setReactantB("");
    setReactionResult(null);
    setIsReacting(false);
  };

  return (
    <div className="p-6 rounded-lg max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold text-center mb-6 text-gray-800">Chemical Reactions Simulator</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold mb-4 border-b pb-2">Select Reactants</h3>
          
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">Reactant A</label>
            <select 
              value={reactantA} 
              onChange={(e) => setReactantA(e.target.value)}
              className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">-- Select Reactant A --</option>
              <option value="Hydrogen">Hydrogen</option>
              <option value="Zinc">Zinc</option>
              <option value="Silver Nitrate">Silver Nitrate</option>
              <option value="Calcium Carbonate">Calcium Carbonate</option>
            </select>
          </div>
          
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-1">Reactant B / Condition</label>
            <select 
              value={reactantB} 
              onChange={(e) => setReactantB(e.target.value)}
              className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">-- Select Reactant B --</option>
              <option value="Oxygen">Oxygen</option>
              <option value="Hydrochloric Acid">Hydrochloric Acid</option>
              <option value="Sodium Chloride">Sodium Chloride</option>
              <option value="Heat">Heat</option>
            </select>
          </div>
          
          <div className="flex gap-4">
            <button 
              onClick={handleReact}
              disabled={!reactantA || !reactantB || isReacting}
              className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md font-medium hover:bg-blue-700 transition disabled:opacity-50"
            >
              React!
            </button>
            <button 
              onClick={reset}
              className="flex-1 bg-gray-200 text-gray-800 py-2 px-4 rounded-md font-medium hover:bg-gray-300 transition"
            >
              Reset
            </button>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col items-center justify-center">
          <h3 className="text-lg font-semibold mb-6 w-full text-left border-b pb-2">Observation Area</h3>
          
          <div className={`w-32 h-40 border-4 border-gray-300 rounded-b-3xl rounded-t-sm relative flex items-end justify-center overflow-hidden transition-all duration-1000 ${reactionResult ? reactionResult.color : "bg-transparent"}`}>
            {isReacting && (
              <div className="absolute inset-0 flex items-center justify-center bg-yellow-200 animate-pulse opacity-70">
                <span className="font-bold text-yellow-800">Mixing...</span>
              </div>
            )}
            
            {reactionResult && reactionResult.type === "Displacement" && (
              <div className="absolute inset-0 overflow-hidden">
                {[...Array(10)].map((_, i) => (
                  <div key={i} className="absolute bg-white rounded-full w-2 h-2 animate-ping" style={{
                    left: `${Math.random() * 100}%`,
                    bottom: `${Math.random() * 50}%`,
                    animationDuration: `${1 + Math.random()}s`,
                    animationDelay: `${Math.random()}s`
                  }}></div>
                ))}
              </div>
            )}
          </div>
          
          <div className="mt-4 text-center min-h-24 w-full p-4 rounded-lg">
            {!isReacting && !reactionResult && (
              <p className="text-gray-500 italic">Select two reactants and click React to observe.</p>
            )}
            {isReacting && (
              <p className="text-blue-600 font-medium animate-pulse">Chemical reaction in progress...</p>
            )}
            {reactionResult && (
              <div>
                <p className="font-bold text-lg text-gray-800">{reactionResult.result}</p>
                <p className="text-sm text-blue-600 font-medium mb-2">Type: {reactionResult.type}</p>
                <p className="text-gray-700 italic border-t pt-2 mt-2">{reactionResult.observation}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default HelpChemicalReactions;
