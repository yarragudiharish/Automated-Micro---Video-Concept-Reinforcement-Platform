import React, { useState } from "react";

const HelpMetalsAndNonMetals = () => {
  const [selectedElement, setSelectedElement] = useState("");
  const [activeTest, setActiveTest] = useState("");
  const [testResult, setTestResult] = useState(null);
  const [isAnimating, setIsAnimating] = useState(false);

  const elements = [
    { id: "iron", name: "Iron (Fe)", type: "metal", color: "bg-gray-400" },
    { id: "copper", name: "Copper (Cu)", type: "metal", color: "bg-orange-400" },
    { id: "sulfur", name: "Sulfur (S)", type: "non-metal", color: "bg-yellow-300" },
    { id: "carbon", name: "Carbon (Coal)", type: "non-metal", color: "bg-gray-800" },
  ];

  const tests = [
    { id: "conductivity", name: "Electrical Conductivity Test" },
    { id: "malleability", name: "Malleability (Hammer Test)" },
    { id: "acid", name: "Reaction with Dilute Acid (HCl)" },
  ];

  const runTest = () => {
    if (!selectedElement || !activeTest) return;

    setIsAnimating(true);
    setTestResult(null);

    setTimeout(() => {
      const element = elements.find(e => e.id === selectedElement);
      let resultData = { success: false, message: "", visual: "" };

      if (activeTest === "conductivity") {
        if (element.type === "metal") {
          resultData = { success: true, message: `The bulb lights up! ${element.name} is a good conductor of electricity.`, visual: "bulb-on" };
        } else {
          resultData = { success: false, message: `The bulb does not light up. ${element.name} is a poor conductor of electricity.`, visual: "bulb-off" };
        }
      } 
      else if (activeTest === "malleability") {
        if (element.type === "metal") {
          resultData = { success: true, message: `${element.name} flattens into a thin sheet. It is malleable.`, visual: "flattened" };
        } else {
          resultData = { success: false, message: `${element.name} shatters into pieces. It is brittle.`, visual: "shattered" };
        }
      }
      else if (activeTest === "acid") {
        if (element.type === "metal") {
          resultData = { success: true, message: `Bubbles of Hydrogen gas are released. ${element.name} reacts with acid.`, visual: "bubbles" };
        } else {
          resultData = { success: false, message: `No reaction occurs. ${element.name} does not react with dilute acid.`, visual: "no-reaction" };
        }
      }

      setTestResult(resultData);
      setIsAnimating(false);
    }, 1500);
  };

  const reset = () => {
    setSelectedElement("");
    setActiveTest("");
    setTestResult(null);
    setIsAnimating(false);
  };

  return (
    <div className="p-6 rounded-lg max-w-4xl mx-auto border border-gray-200">
      <h2 className="text-2xl font-bold text-center mb-6 text-gray-800">Metals vs Non-Metals Virtual Lab</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
        
        {/* Controls */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold mb-4 border-b pb-2">Control Panel</h3>
          
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">1. Select an Element</label>
            <div className="grid grid-cols-2 gap-2">
              {elements.map(el => (
                <button
                  key={el.id}
                  onClick={() => { setSelectedElement(el.id); setTestResult(null); }}
                  className={`p-3 rounded-md border text-sm font-medium transition ${
                    selectedElement === el.id ? 'bg-blue-100 border-blue-500' : 'border-gray-200 hover:bg-gray-100'
                  }`}
                >
                  <div className={`w-4 h-4 rounded-full mx-auto mb-1 ${el.color} border border-gray-400`}></div>
                  {el.name}
                </button>
              ))}
            </div>
          </div>
          
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">2. Choose a Test</label>
            <div className="space-y-2">
              {tests.map(t => (
                <label key={t.id} className={`block p-3 rounded-md border cursor-pointer transition ${activeTest === t.id ? 'bg-orange-50 border-orange-500' : 'hover:border-gray-200'}`}>
                  <input 
                    type="radio" 
                    name="test" 
                    value={t.id} 
                    checked={activeTest === t.id}
                    onChange={(e) => { setActiveTest(e.target.value); setTestResult(null); }}
                    className="hidden"
                  />
                  <span className="font-medium text-gray-800 text-sm">{t.name}</span>
                </label>
              ))}
            </div>
          </div>
          
          <div className="flex gap-2">
            <button 
              onClick={runTest}
              disabled={!selectedElement || !activeTest || isAnimating}
              className="flex-1 bg-blue-600 text-white py-3 px-4 rounded-md font-bold hover:bg-blue-700 transition disabled:opacity-50"
            >
              {isAnimating ? "Running Test..." : "Perform Test"}
            </button>
            <button 
              onClick={reset}
              className="bg-gray-200 text-gray-800 py-3 px-4 rounded-md font-bold hover:bg-gray-300 transition"
            >
              Reset
            </button>
          </div>
        </div>

        {/* Visual Lab Area */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col items-center justify-between">
          <h3 className="text-lg font-semibold mb-4 w-full text-left border-b pb-2">Virtual Test Area</h3>
          
          <div className="flex-1 flex flex-col items-center justify-center w-full py-8 relative">
            
            {!selectedElement ? (
              <p className="text-gray-400 italic">Select an element to place it on the test bench.</p>
            ) : (
              <div className="relative w-full h-48 flex items-center justify-center">
                
                {/* The Element visual */}
                {!isAnimating && (!testResult || testResult.visual !== "shattered") && (
                  <div className={`w-24 h-24 rounded-lg shadow-md border-2 border-gray-400 flex items-center justify-center transition-all duration-500 ${elements.find(e => e.id === selectedElement).color} ${testResult?.visual === "flattened" ? "scale-x-150 scale-y-50" : ""}`}>
                    <span className="font-bold text-white drop-shadow-md text-xl mix-blend-difference">
                      {elements.find(e => e.id === selectedElement).id.toUpperCase()}
                    </span>
                  </div>
                )}

                {/* Shattered visual */}
                {!isAnimating && testResult?.visual === "shattered" && (
                  <div className="relative w-32 h-32">
                    {[...Array(6)].map((_, i) => (
                      <div key={i} className={`absolute w-8 h-8 rounded-sm ${elements.find(e => e.id === selectedElement).color}`} style={{
                        top: `${Math.random() * 80}%`, left: `${Math.random() * 80}%`,
                        transform: `rotate(${Math.random() * 360}deg)`
                      }}></div>
                    ))}
                  </div>
                )}

                {/* Conductivity Test Visuals */}
                {activeTest === "conductivity" && (testResult || isAnimating) && (
                  <div className="absolute top-0 right-10 flex flex-col items-center">
                    <div className={`w-12 h-12 rounded-full border-2 transition-colors ${testResult?.visual === "bulb-on" ? "bg-yellow-300 border-yellow-500 shadow-[0_0_30px_#fde047]" : "bg-gray-100 border-gray-300"}`}></div>
                    <div className="w-4 h-6 bg-gray-400"></div>
                  </div>
                )}

                {/* Acid Test Visuals (Bubbles) */}
                {activeTest === "acid" && testResult?.visual === "bubbles" && (
                  <div className="absolute inset-0 overflow-hidden">
                    {[...Array(15)].map((_, i) => (
                      <div key={i} className="absolute bottom-10 bg-blue-200 rounded-full opacity-60 animate-bounce" style={{
                        width: `${Math.random() * 8 + 4}px`, height: `${Math.random() * 8 + 4}px`,
                        left: `${40 + Math.random() * 20}%`, animationDuration: `${0.5 + Math.random()}s`
                      }}></div>
                    ))}
                  </div>
                )}

                {/* Animation Overlay */}
                {isAnimating && (
                  <div className="absolute inset-0 flex items-center justify-center bg-white/50 backdrop-blur-sm z-10">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                  </div>
                )}

              </div>
            )}
          </div>
          
          <div className="mt-6 w-full min-h-[4rem]">
            {testResult && (
              <div className={`p-4 rounded-lg border ${testResult.success ? 'border-green-200 text-green-800' : 'bg-red-50 border-red-200 text-red-800'}`}>
                <p className="font-medium text-center">{testResult.message}</p>
                <p className="text-sm text-center mt-1">
                  Conclusion: {elements.find(e => e.id === selectedElement).name} is a <strong className="uppercase">{elements.find(e => e.id === selectedElement).type}</strong>.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default HelpMetalsAndNonMetals;
