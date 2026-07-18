import React, { useState } from "react";

const HelpTypesOfSubstances = () => {
  const [selectedItem, setSelectedItem] = useState(null);
  const [classification, setClassification] = useState(null);
  const [feedback, setFeedback] = useState("");

  const items = [
    { id: "gold", name: "Gold Bar (Au)", type: "element", desc: "Made entirely of one type of atom (Gold atoms). Cannot be broken down further." },
    { id: "water", name: "Pure Water (H₂O)", type: "compound", desc: "Made of Hydrogen and Oxygen atoms chemically bonded in a fixed 2:1 ratio." },
    { id: "saltwater", name: "Salt Water", type: "mixture", desc: "Salt (NaCl) and Water (H₂O) physically mixed but not chemically bonded. Uniform throughout." },
    { id: "sand", name: "Sand & Gravel", type: "mixture", desc: "Various rocks and minerals physically mixed. Not uniform throughout." },
    { id: "oxygen", name: "Oxygen Gas (O₂)", type: "element", desc: "Made entirely of Oxygen atoms bonded to each other." },
    { id: "co2", name: "Carbon Dioxide (CO₂)", type: "compound", desc: "Carbon and Oxygen chemically bonded in a fixed ratio." }
  ];

  const handleClassify = (type) => {
    if (!selectedItem) return;
    
    setClassification(type);
    if (selectedItem.type === type) {
      setFeedback("✅ Correct! " + selectedItem.desc);
    } else {
      setFeedback("❌ Incorrect. Try again!");
    }
  };

  // Render a visual representation of molecules based on item ID
  const renderVisual = (id) => {
    switch (id) {
      case "gold":
        return (
          <div className="flex flex-wrap gap-1 p-2 w-24 h-24 items-center justify-center">
            {[...Array(9)].map((_, i) => <div key={i} className="w-6 h-6 bg-yellow-400 rounded-full border border-yellow-600 shadow-sm"></div>)}
          </div>
        );
      case "water":
        return (
          <div className="relative w-24 h-24 flex items-center justify-center">
            <div className="absolute w-10 h-10 bg-red-500 rounded-full border border-red-700 shadow-sm z-10"></div>
            <div className="absolute w-6 h-6 bg-white rounded-full border border-gray-400 -ml-8 mt-6"></div>
            <div className="absolute w-6 h-6 bg-white rounded-full border border-gray-400 ml-8 mt-6"></div>
          </div>
        );
      case "oxygen":
        return (
          <div className="relative w-24 h-24 flex items-center justify-center">
            <div className="w-8 h-8 bg-red-500 rounded-full border border-red-700 shadow-sm -mr-2 z-10"></div>
            <div className="w-8 h-8 bg-red-500 rounded-full border border-red-700 shadow-sm"></div>
          </div>
        );
      case "co2":
        return (
          <div className="relative w-24 h-24 flex items-center justify-center">
            <div className="w-8 h-8 bg-red-500 rounded-full border border-red-700 shadow-sm -mr-1 z-0"></div>
            <div className="w-10 h-10 bg-gray-800 rounded-full border border-gray-900 shadow-sm z-10"></div>
            <div className="w-8 h-8 bg-red-500 rounded-full border border-red-700 shadow-sm -ml-1 z-0"></div>
          </div>
        );
      case "saltwater":
        return (
          <div className="relative w-32 h-32 bg-blue-100 rounded-full border-4 border-blue-200 overflow-hidden">
            {/* Water molecules */}
            <div className="absolute top-2 left-4 w-4 h-4 bg-red-400 rounded-full"></div>
            <div className="absolute top-8 left-16 w-4 h-4 bg-red-400 rounded-full"></div>
            <div className="absolute bottom-6 left-10 w-4 h-4 bg-red-400 rounded-full"></div>
            {/* Na+ and Cl- ions */}
            <div className="absolute top-6 left-10 w-3 h-3 bg-purple-500 rounded-full"></div>
            <div className="absolute bottom-10 left-16 w-5 h-5 0 rounded-full"></div>
            <div className="absolute bottom-4 left-20 w-3 h-3 bg-purple-500 rounded-full"></div>
          </div>
        );
      case "sand":
        return (
          <div className="relative w-32 h-32 bg-yellow-50 rounded-full border-4 border-yellow-200 overflow-hidden">
            <div className="absolute top-4 left-6 w-8 h-6 bg-stone-500 rounded-sm transform rotate-12"></div>
            <div className="absolute top-12 left-16 w-10 h-8 bg-stone-400 rounded-full"></div>
            <div className="absolute bottom-6 left-4 w-12 h-6 bg-stone-600 rounded-lg transform -rotate-12"></div>
            <div className="absolute bottom-8 left-20 w-6 h-6 bg-stone-300 rounded-sm transform rotate-45"></div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="p-6 rounded-lg max-w-4xl mx-auto border border-gray-200">
      <h2 className="text-2xl font-bold text-center mb-6 text-gray-800">Classification Sandbox</h2>
      
      <div className="mb-8">
        <h3 className="text-lg font-semibold mb-3">1. Select a substance to inspect:</h3>
        <div className="flex flex-wrap gap-3">
          {items.map(item => (
            <button
              key={item.id}
              onClick={() => { setSelectedItem(item); setClassification(null); setFeedback(""); }}
              className={`px-4 py-3 rounded-lg font-medium border transition-all ${
                selectedItem?.id === item.id ? 'bg-blue-100 border-blue-500 ring-2 ring-blue-300' : 'bg-white hover:border-gray-300'
              }`}
            >
              {item.name}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100 min-h-[400px] flex flex-col items-center">
        {selectedItem ? (
          <>
            <h3 className="text-2xl font-bold text-gray-800 mb-2">{selectedItem.name}</h3>
            <p className="text-gray-500 mb-8 text-sm uppercase tracking-widest">Microscopic View</p>
            
            <div className="p-8 rounded-full border-2 border-dashed border-gray-300 mb-8 flex items-center justify-center min-w-[200px] min-h-[200px]">
              {renderVisual(selectedItem.id)}
            </div>

            <div className="w-full max-w-4xl">
              <h4 className="text-center font-semibold text-gray-700 mb-4">Classify this substance:</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <button 
                  onClick={() => handleClassify('element')}
                  className={`py-3 rounded-lg font-bold transition-all border-2 ${classification === 'element' ? 'bg-orange-500 text-white border-orange-600 shadow-md' : 'bg-orange-50 border-orange-200 text-orange-700 hover:bg-orange-100'}`}
                >
                  Element
                </button>
                <button 
                  onClick={() => handleClassify('compound')}
                  className={`py-3 rounded-lg font-bold transition-all border-2 ${classification === 'compound' ? 'bg-purple-500 text-white border-purple-600 shadow-md' : 'bg-purple-50 border-purple-200 text-purple-700 hover:bg-purple-100'}`}
                >
                  Compound
                </button>
                <button 
                  onClick={() => handleClassify('mixture')}
                  className={`py-3 rounded-lg font-bold transition-all border-2 ${classification === 'mixture' ? '0 text-white border-green-600 shadow-md' : 'border-green-200 text-green-700 hover:bg-green-100'}`}
                >
                  Mixture
                </button>
              </div>

              {feedback && (
                <div className={`p-4 rounded-lg text-center font-medium border-2 animate-pulse ${
                  feedback.includes('✅') ? 'border-green-300 text-green-800' : 'bg-red-50 border-red-300 text-red-800'
                }`}>
                  {feedback}
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-gray-400">
            <svg className="w-16 h-16 mb-4 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
            </svg>
            <p className="text-xl">Select a substance from above to begin classification.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default HelpTypesOfSubstances;
