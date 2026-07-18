import React, { useState } from "react";

const HelpPeriodicClassification = () => {
  const [selectedElement, setSelectedElement] = useState(null);
  const [showTrends, setShowTrends] = useState(false);

  // Simplified first 20 elements for demonstration
  const elements = [
    { atomic: 1, symbol: "H", name: "Hydrogen", group: 1, period: 1, type: "nonmetal", valency: 1, size: 53 },
    { atomic: 2, symbol: "He", name: "Helium", group: 18, period: 1, type: "noble", valency: 0, size: 31 },
    { atomic: 3, symbol: "Li", name: "Lithium", group: 1, period: 2, type: "metal", valency: 1, size: 167 },
    { atomic: 4, symbol: "Be", name: "Beryllium", group: 2, period: 2, type: "metal", valency: 2, size: 112 },
    { atomic: 5, symbol: "B", name: "Boron", group: 13, period: 2, type: "metalloid", valency: 3, size: 87 },
    { atomic: 6, symbol: "C", name: "Carbon", group: 14, period: 2, type: "nonmetal", valency: 4, size: 67 },
    { atomic: 7, symbol: "N", name: "Nitrogen", group: 15, period: 2, type: "nonmetal", valency: 3, size: 56 },
    { atomic: 8, symbol: "O", name: "Oxygen", group: 16, period: 2, type: "nonmetal", valency: 2, size: 48 },
    { atomic: 9, symbol: "F", name: "Fluorine", group: 17, period: 2, type: "nonmetal", valency: 1, size: 42 },
    { atomic: 10, symbol: "Ne", name: "Neon", group: 18, period: 2, type: "noble", valency: 0, size: 38 },
    { atomic: 11, symbol: "Na", name: "Sodium", group: 1, period: 3, type: "metal", valency: 1, size: 190 },
    { atomic: 12, symbol: "Mg", name: "Magnesium", group: 2, period: 3, type: "metal", valency: 2, size: 145 },
    { atomic: 13, symbol: "Al", name: "Aluminum", group: 13, period: 3, type: "metal", valency: 3, size: 118 },
    { atomic: 14, symbol: "Si", name: "Silicon", group: 14, period: 3, type: "metalloid", valency: 4, size: 111 },
    { atomic: 15, symbol: "P", name: "Phosphorus", group: 15, period: 3, type: "nonmetal", valency: 3, size: 98 },
    { atomic: 16, symbol: "S", name: "Sulfur", group: 16, period: 3, type: "nonmetal", valency: 2, size: 88 },
    { atomic: 17, symbol: "Cl", name: "Chlorine", group: 17, period: 3, type: "nonmetal", valency: 1, size: 79 },
    { atomic: 18, symbol: "Ar", name: "Argon", group: 18, period: 3, type: "noble", valency: 0, size: 71 },
    { atomic: 19, symbol: "K", name: "Potassium", group: 1, period: 4, type: "metal", valency: 1, size: 243 },
    { atomic: 20, symbol: "Ca", name: "Calcium", group: 2, period: 4, type: "metal", valency: 2, size: 194 },
  ];

  const getColor = (type) => {
    switch(type) {
      case "metal": return "bg-blue-100 hover:bg-blue-200 border-blue-300";
      case "nonmetal": return "bg-green-100 hover:bg-green-200 border-green-300";
      case "metalloid": return "bg-orange-100 hover:bg-orange-200 border-orange-300";
      case "noble": return "bg-purple-100 hover:bg-purple-200 border-purple-300";
      default: return "bg-gray-100";
    }
  };

  const getElementByCoord = (p, g) => elements.find(e => e.period === p && e.group === g);

  // Layout definition (first 4 periods, groups 1,2 and 13-18)
  const gridTemplate = [
    [1, null, null, null, null, null, null, 18],
    [1, 2, 13, 14, 15, 16, 17, 18],
    [1, 2, 13, 14, 15, 16, 17, 18],
    [1, 2, null, null, null, null, null, null]
  ];

  return (
    <div className="p-6 rounded-lg max-w-4xl mx-auto border border-gray-200">
      <h2 className="text-2xl font-bold text-center mb-6 text-gray-800">Interactive Periodic Table (First 20 Elements)</h2>
      
      <div className="flex flex-col md:flex-row gap-8 mb-8">
        
        {/* The Periodic Table */}
        <div className="flex-1 bg-white p-6 rounded-xl shadow-sm border border-gray-100 overflow-x-auto">
          
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold border-b pb-2">Periodic Trends Sandbox</h3>
            <button 
              onClick={() => setShowTrends(!showTrends)}
              className={`px-4 py-2 rounded-md font-bold transition ${showTrends ? 'bg-orange-500 text-white shadow-inner' : 'bg-gray-200 text-gray-800 hover:bg-gray-300'}`}
            >
              {showTrends ? "Hide Atomic Size" : "Show Atomic Size Trends"}
            </button>
          </div>

          <div className="grid gap-2 min-w-[600px] mt-8 relative">
            
            {/* Trend arrows */}
            {showTrends && (
              <>
                <div className="absolute -top-6 left-1/4 w-1/2 flex items-center justify-center text-sm font-bold text-red-500">
                  <span className="mr-2">Atomic Size Decreases ➔</span>
                </div>
                <div className="absolute -left-6 top-1/4 h-1/2 flex items-center justify-center text-sm font-bold text-blue-500" style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}>
                  <span>Atomic Size Increases ➔</span>
                </div>
              </>
            )}

            {gridTemplate.map((rowGroups, pIdx) => {
              const period = pIdx + 1;
              return (
                <div key={period} className="flex gap-2">
                  <div className="w-6 flex items-center justify-center font-bold text-gray-400">P{period}</div>
                  
                  <div className="flex gap-2 flex-1">
                    {rowGroups.map((g, idx) => {
                      if (g === null) return <div key={idx} className="flex-1"></div>;
                      
                      const el = getElementByCoord(period, g);
                      if (!el) return <div key={idx} className="flex-1"></div>;

                      return (
                        <button
                          key={el.atomic}
                          onClick={() => setSelectedElement(el)}
                          className={`flex-1 aspect-square flex flex-col items-center justify-center rounded border transition-all ${getColor(el.type)} ${selectedElement?.atomic === el.atomic ? 'ring-4 ring-gray-400 scale-110 shadow-lg z-10' : ''}`}
                        >
                          <span className="text-xs text-gray-500 self-start ml-1 mt-1">{el.atomic}</span>
                          <span className="font-bold text-xl">{el.symbol}</span>
                          {!showTrends && <span className="text-[10px] truncate w-full text-center">{el.name}</span>}
                          
                          {/* Atomic size visualization overlay */}
                          {showTrends && (
                            <div className="absolute inset-0 flex items-center justify-center opacity-30 pointer-events-none">
                              <div className="bg-black rounded-full" style={{ width: `${el.size/4}px`, height: `${el.size/4}px` }}></div>
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Legend */}
          <div className="flex gap-4 justify-center mt-8 text-sm font-medium text-gray-600">
            <div className="flex items-center gap-1"><div className="w-4 h-4 bg-blue-100 border border-blue-300 rounded"></div> Metals</div>
            <div className="flex items-center gap-1"><div className="w-4 h-4 bg-green-100 border border-green-300 rounded"></div> Non-Metals</div>
            <div className="flex items-center gap-1"><div className="w-4 h-4 bg-orange-100 border border-orange-300 rounded"></div> Metalloids</div>
            <div className="flex items-center gap-1"><div className="w-4 h-4 bg-purple-100 border border-purple-300 rounded"></div> Noble Gases</div>
          </div>
        </div>

        {/* Information Panel */}
        <div className="md:w-1/3 bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold mb-4 border-b pb-2">Element Inspector</h3>
          
          {selectedElement ? (
            <div>
              <div className="flex items-center gap-4 mb-6">
                <div className={`w-20 h-20 flex items-center justify-center rounded-lg border-2 text-3xl font-bold shadow-sm ${getColor(selectedElement.type)}`}>
                  {selectedElement.symbol}
                </div>
                <div>
                  <h4 className="text-xl font-bold text-gray-800">{selectedElement.name}</h4>
                  <p className="text-gray-500 capitalize">{selectedElement.type}</p>
                </div>
              </div>

              <div className="space-y-4 text-gray-700">
                <div className="flex justify-between border-b pb-1">
                  <span className="font-medium text-gray-500">Atomic Number</span>
                  <span className="font-bold">{selectedElement.atomic}</span>
                </div>
                <div className="flex justify-between border-b pb-1">
                  <span className="font-medium text-gray-500">Group</span>
                  <span className="font-bold">{selectedElement.group}</span>
                </div>
                <div className="flex justify-between border-b pb-1">
                  <span className="font-medium text-gray-500">Period</span>
                  <span className="font-bold">{selectedElement.period}</span>
                </div>
                <div className="flex justify-between border-b pb-1">
                  <span className="font-medium text-gray-500">Valency</span>
                  <span className="font-bold">{selectedElement.valency}</span>
                </div>
                <div className="flex justify-between border-b pb-1">
                  <span className="font-medium text-gray-500">Atomic Radius</span>
                  <span className="font-bold text-orange-600">{selectedElement.size} pm</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-gray-400 p-8 text-center border-2 border-dashed rounded-lg">
              <svg className="w-12 h-12 mb-2 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122" />
              </svg>
              <p>Click on any element in the table to view its chemical properties.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default HelpPeriodicClassification;
