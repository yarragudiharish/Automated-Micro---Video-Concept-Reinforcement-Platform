import React, { useState } from "react";

const HelpWaterPurification = () => {
  const [stagesCompleted, setStagesCompleted] = useState([]);
  const [waterPurity, setWaterPurity] = useState(0); // 0 to 100
  const [message, setMessage] = useState("Start by adding Alum for Coagulation.");

  const stages = [
    { id: "coagulation", name: "1. Coagulation (Add Alum)", effect: 20 },
    { id: "sedimentation", name: "2. Sedimentation", effect: 30 },
    { id: "filtration", name: "3. Filtration", effect: 30 },
    { id: "chlorination", name: "4. Chlorination", effect: 20 },
  ];

  const handleStage = (stageId) => {
    const stageIndex = stages.findIndex(s => s.id === stageId);
    
    // Check if previous stages are completed
    if (stageIndex > 0 && !stagesCompleted.includes(stages[stageIndex - 1].id)) {
      setMessage(`❌ You must complete ${stages[stageIndex - 1].name} before this step!`);
      return;
    }

    if (!stagesCompleted.includes(stageId)) {
      setStagesCompleted([...stagesCompleted, stageId]);
      setWaterPurity(prev => Math.min(100, prev + stages[stageIndex].effect));
      
      if (stageId === "chlorination") {
        setMessage("🎉 Success! The water is now 100% pure and safe to drink.");
      } else {
        setMessage(`✅ ${stages[stageIndex].name} applied successfully. Water purity improved.`);
      }
    } else {
      setMessage(`ℹ️ You have already applied ${stages[stageIndex].name}.`);
    }
  };

  const reset = () => {
    setStagesCompleted([]);
    setWaterPurity(0);
    setMessage("Start by adding Alum for Coagulation.");
  };

  // Determine water color based on purity
  const getWaterColor = () => {
    if (waterPurity === 0) return "bg-[#6b5835]"; // muddy brown
    if (waterPurity <= 20) return "bg-[#8f805f]"; // slightly less muddy
    if (waterPurity <= 50) return "bg-[#aeb09c]"; // cloudy grayish
    if (waterPurity <= 80) return "bg-[#c1dbdf]"; // light cloudy blue
    return "bg-[#8ee5f5]"; // crystal clear blue
  };

  return (
    <div className="p-6 rounded-lg max-w-4xl mx-auto border border-gray-200">
      <h2 className="text-2xl font-bold text-center mb-6 text-gray-800">Water Purification Plant Simulator</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
        
        {/* Process Controls */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-semibold mb-4 border-b pb-2">Treatment Stages</h3>
            <p className="text-sm text-gray-600 mb-4">Apply the purification techniques in the correct order to reach 100% purity.</p>
            
            <div className="space-y-3">
              {stages.map((stage) => {
                const isCompleted = stagesCompleted.includes(stage.id);
                return (
                  <button
                    key={stage.id}
                    onClick={() => handleStage(stage.id)}
                    disabled={isCompleted}
                    className={`w-full text-left px-4 py-3 rounded-md font-medium transition flex justify-between items-center ${
                      isCompleted 
                        ? 'bg-green-100 text-green-800 border border-green-300' 
                        : 'bg-blue-50 text-blue-800 hover:bg-blue-100 border border-blue-200'
                    }`}
                  >
                    <span>{stage.name}</span>
                    {isCompleted && <span>✓</span>}
                  </button>
                );
              })}
            </div>
          </div>
          
          <button 
            onClick={reset}
            className="w-full mt-6 bg-gray-200 text-gray-800 py-2 px-4 rounded-md font-medium hover:bg-gray-300 transition"
          >
            Reset Simulator
          </button>
        </div>

        {/* Observation Tank */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col items-center">
          <h3 className="text-lg font-semibold mb-4 w-full text-left border-b pb-2">Water Tank</h3>
          
          <div className="w-full max-w-4xl relative mb-6">
            <div className="w-full h-64 border-4 border-gray-300 rounded-b-3xl rounded-t-sm relative flex flex-col justify-end overflow-hidden">
              <div className={`w-full transition-all duration-1000 relative ${getWaterColor()}`} style={{ height: '80%' }}>
                
                {/* Floating impurities */}
                {waterPurity < 80 && (
                  <div className="absolute inset-0 overflow-hidden opacity-50">
                    {[...Array(15)].map((_, i) => (
                      <div key={i} className={`absolute bg-amber-900 rounded-full animate-bounce`} style={{
                        width: `${Math.random() * 6 + 2}px`,
                        height: `${Math.random() * 6 + 2}px`,
                        left: `${Math.random() * 100}%`,
                        top: `${Math.random() * 100}%`,
                        animationDuration: `${2 + Math.random() * 2}s`,
                        animationDelay: `${Math.random()}s`
                      }}></div>
                    ))}
                  </div>
                )}
                
                {/* Sedimentation layer */}
                {stagesCompleted.includes('coagulation') && !stagesCompleted.includes('filtration') && (
                  <div className="absolute bottom-0 w-full h-4 bg-amber-900 opacity-80"></div>
                )}

                {/* Bubbles for chlorination */}
                {stagesCompleted.includes('chlorination') && (
                  <div className="absolute inset-0 overflow-hidden">
                    {[...Array(10)].map((_, i) => (
                      <div key={i} className={`absolute bg-white rounded-full opacity-60 animate-ping`} style={{
                        width: '4px',
                        height: '4px',
                        left: `${Math.random() * 100}%`,
                        bottom: `${Math.random() * 50}%`,
                        animationDuration: `${1 + Math.random()}s`
                      }}></div>
                    ))}
                  </div>
                )}
              </div>
            </div>
            
            <div className="absolute top-0 right-[-10px] bg-white px-2 py-1 border rounded shadow text-sm font-bold">
              {waterPurity}% Pure
            </div>
          </div>
          
          <div className={`mt-2 text-center w-full p-3 rounded-lg border ${
            message.includes('❌') ? 'bg-red-50 text-red-700 border-red-200' :
            message.includes('🎉') ? 'text-green-700 border-green-200' :
            'bg-blue-50 text-blue-700 border-blue-200'
          }`}>
            <p className="font-medium">{message}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HelpWaterPurification;
