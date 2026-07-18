import React, { useState } from "react";

const plantParts = [
  {
    id: "flower",
    label: "Flower",
    color: "#f472b6",
    hoverColor: "#ec4899",
    icon: "🌸",
    function: "The reproductive organ. Contains stamens (male) and pistil (female) to produce seeds through fertilization. Attracts pollinators with bright colors and nectar.",
    x: 50,
    y: 8,
    size: 20
  },
  {
    id: "leaf1",
    label: "Leaf",
    color: "#4ade80",
    hoverColor: "#22c55e",
    icon: "🍃",
    function: "The food factory. Performs photosynthesis using sunlight, water (H₂O), and carbon dioxide (CO₂) to produce glucose (C₆H₁₂O₆) and oxygen.",
    x: 25,
    y: 30,
    size: 18
  },
  {
    id: "leaf2",
    label: "Leaf",
    color: "#4ade80",
    hoverColor: "#22c55e",
    icon: "🍃",
    function: "The food factory. Performs photosynthesis using sunlight, water (H₂O), and carbon dioxide (CO₂) to produce glucose (C₆H₁₂O₆) and oxygen.",
    x: 75,
    y: 35,
    size: 16
  },
  {
    id: "stem",
    label: "Stem",
    color: "#a16207",
    hoverColor: "#854d0e",
    icon: "🌿",
    function: "The transport highway. Moves water and minerals from roots to leaves (via Xylem) and food from leaves to all parts (via Phloem). Provides structural support.",
    x: 50,
    y: 55,
    size: 14
  },
  {
    id: "fruit",
    label: "Fruit & Seed",
    color: "#f97316",
    hoverColor: "#ea580c",
    icon: "🍎",
    function: "Develops from the fertilized flower. Protects the seed and aids in dispersal. The seed contains the plant embryo that grows into a new plant.",
    x: 72,
    y: 20,
    size: 14
  },
  {
    id: "roots",
    label: "Roots",
    color: "#92400e",
    hoverColor: "#78350f",
    icon: "🌱",
    function: "The anchor and absorption system. Holds the plant firmly in soil. Absorbs water and dissolved minerals through root hair cells. May store food (e.g., carrot, radish).",
    x: 50,
    y: 82,
    size: 18
  },
];

const QUIZ_MODE_LABELS = ["Flower", "Leaf", "Stem", "Fruit & Seed", "Roots"];

const HelpPlantParts = () => {
  const [hoveredPart, setHoveredPart] = useState(null);
  const [mode, setMode] = useState("explore"); // 'explore' | 'quiz'
  const [quizPart, setQuizPart] = useState(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizCount, setQuizCount] = useState(0);
  const [quizFeedback, setQuizFeedback] = useState(null);
  const [shuffledParts, setShuffledParts] = useState([]);

  const startQuiz = () => {
    const shuffled = [...plantParts].sort(() => Math.random() - 0.5);
    setShuffledParts(shuffled);
    setQuizPart(shuffled[0]);
    setQuizScore(0);
    setQuizCount(0);
    setQuizFeedback(null);
    setMode("quiz");
  };

  const handleQuizAnswer = (label) => {
    const isCorrect = label === quizPart.label;
    setQuizFeedback(isCorrect ? "correct" : "wrong");
    const newScore = isCorrect ? quizScore + 1 : quizScore;
    const newCount = quizCount + 1;
    setQuizScore(newScore);
    setQuizCount(newCount);

    setTimeout(() => {
      setQuizFeedback(null);
      const nextIndex = shuffledParts.indexOf(quizPart) + 1;
      if (nextIndex < shuffledParts.length) {
        setQuizPart(shuffledParts[nextIndex]);
      } else {
        setQuizPart(null); // Quiz done
      }
    }, 1200);
  };

  const activePart = hoveredPart ? plantParts.find(p => p.id === hoveredPart) : null;

  return (
    <div className="p-6 rounded-lg max-w-4xl mx-auto border border-gray-200">
      <h2 className="text-2xl font-bold text-center mb-2 text-gray-800">Interactive Plant Diagram</h2>
      
      <div className="flex justify-center gap-4 mb-6">
        <button onClick={() => setMode("explore")} className={`px-5 py-2 rounded-full font-bold transition ${mode === "explore" ? "0 text-white shadow" : "bg-white border text-gray-600 hover:"}`}>
          🔍 Explore Mode
        </button>
        <button onClick={startQuiz} className={`px-5 py-2 rounded-full font-bold transition ${mode === "quiz" ? "bg-orange-500 text-white shadow" : "bg-white border text-gray-600 hover:"}`}>
          🧪 Label Quiz Mode
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Plant SVG Diagram */}
        <div className="bg-white rounded-xl shadow-sm border p-4 flex items-center justify-center min-h-[480px] relative">
          <svg viewBox="0 0 200 220" className="w-full max-w-4xl" style={{ filter: "drop-shadow(0 4px 6px rgba(0,0,0,0.1))" }}>
            {/* Soil */}
            <ellipse cx="100" cy="175" rx="70" ry="12" fill="#7c5c3a" opacity="0.3"/>
            <rect x="30" y="175" width="140" height="35" fill="#7c5c3a" opacity="0.3" rx="2"/>
            
            {/* Roots */}
            <path d="M100 175 Q80 185 70 200" stroke="#92400e" strokeWidth="3" fill="none" strokeLinecap="round"/>
            <path d="M100 175 Q95 190 90 205" stroke="#78350f" strokeWidth="2.5" fill="none" strokeLinecap="round"/>
            <path d="M100 175 Q110 188 115 202" stroke="#92400e" strokeWidth="3" fill="none" strokeLinecap="round"/>
            <path d="M100 175 Q120 183 130 195" stroke="#78350f" strokeWidth="2" fill="none" strokeLinecap="round"/>

            {/* Main Stem */}
            <path d="M100 175 Q98 140 100 80" stroke="#65a30d" strokeWidth="6" fill="none" strokeLinecap="round"/>
            
            {/* Branch Left */}
            <path d="M100 120 Q75 100 55 95" stroke="#65a30d" strokeWidth="3.5" fill="none" strokeLinecap="round"/>
            {/* Branch Right */}
            <path d="M100 100 Q125 88 145 90" stroke="#65a30d" strokeWidth="3" fill="none" strokeLinecap="round"/>
            {/* Branch Right 2 */}
            <path d="M100 140 Q130 130 148 128" stroke="#65a30d" strokeWidth="2.5" fill="none" strokeLinecap="round"/>

            {/* Leaf Left */}
            <ellipse cx="45" cy="88" rx="22" ry="13" fill="#4ade80" transform="rotate(-20, 45, 88)" 
              className="cursor-pointer transition-all"
              style={{ fill: hoveredPart === "leaf1" ? "#22c55e" : "#4ade80" }}
              onMouseEnter={() => setHoveredPart("leaf1")} onMouseLeave={() => setHoveredPart(null)}
              onClick={() => mode === "quiz" && quizPart?.id === "leaf1" && handleQuizAnswer("Leaf")}
            />
            <path d="M55 95 Q50 88 38 82" stroke="#16a34a" strokeWidth="1" fill="none"/>

            {/* Leaf Right */}
            <ellipse cx="150" cy="83" rx="20" ry="11" fill="#4ade80" transform="rotate(15, 150, 83)"
              style={{ fill: hoveredPart === "leaf2" ? "#22c55e" : "#4ade80" }}
              className="cursor-pointer"
              onMouseEnter={() => setHoveredPart("leaf2")} onMouseLeave={() => setHoveredPart(null)}
              onClick={() => mode === "quiz" && quizPart?.id === "leaf2" && handleQuizAnswer("Leaf")}
            />
            <path d="M144 90 Q148 84 160 79" stroke="#16a34a" strokeWidth="1" fill="none"/>

            {/* Fruit */}
            <ellipse cx="148" cy="120" rx="13" ry="15" fill="#f97316"
              style={{ fill: hoveredPart === "fruit" ? "#ea580c" : "#f97316" }}
              className="cursor-pointer"
              onMouseEnter={() => setHoveredPart("fruit")} onMouseLeave={() => setHoveredPart(null)}
            />
            <path d="M148 105 Q151 100 153 97" stroke="#65a30d" strokeWidth="1.5" fill="none" strokeLinecap="round"/>

            {/* Stem hotspot */}
            <rect x="92" y="100" width="16" height="60" fill="transparent" className="cursor-pointer"
              onMouseEnter={() => setHoveredPart("stem")} onMouseLeave={() => setHoveredPart(null)}
            />

            {/* Root hotspot */}
            <ellipse cx="100" cy="190" rx="35" ry="18" fill="transparent" className="cursor-pointer"
              onMouseEnter={() => setHoveredPart("roots")} onMouseLeave={() => setHoveredPart(null)}
            />

            {/* Flower */}
            <g onMouseEnter={() => setHoveredPart("flower")} onMouseLeave={() => setHoveredPart(null)} className="cursor-pointer">
              {[0, 60, 120, 180, 240, 300].map((angle, i) => (
                <ellipse key={i}
                  cx={100 + 14 * Math.cos((angle * Math.PI) / 180)}
                  cy={65 + 14 * Math.sin((angle * Math.PI) / 180)}
                  rx="9" ry="6"
                  fill={hoveredPart === "flower" ? "#ec4899" : "#f472b6"}
                  transform={`rotate(${angle}, ${100 + 14 * Math.cos((angle * Math.PI) / 180)}, ${65 + 14 * Math.sin((angle * Math.PI) / 180)})`}
                />
              ))}
              <circle cx="100" cy="65" r="10" fill="#fbbf24"/>
            </g>

            {/* Labels in Explore Mode */}
            {mode === "explore" && (
              <>
                {hoveredPart && (
                  <text x="100" y="15" textAnchor="middle" fontSize="9" fill="#1e293b" fontWeight="bold">
                    {plantParts.find(p => p.id === hoveredPart)?.label}
                  </text>
                )}
              </>
            )}

            {/* Quiz Mode Highlight */}
            {mode === "quiz" && quizPart && (
              <text x="100" y="215" textAnchor="middle" fontSize="8" fill="#7c3aed" fontWeight="bold">
                ← Click on: {quizPart.label}
              </text>
            )}
          </svg>
        </div>

        {/* Info Panel */}
        <div className="bg-white rounded-xl shadow-sm border p-6 flex flex-col">
          
          {mode === "explore" && (
            <>
              <h3 className="text-lg font-semibold mb-4 border-b pb-2">Part Inspector</h3>
              {activePart ? (
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-5">
                    <div className="text-4xl">{activePart.icon}</div>
                    <h4 className="text-2xl font-bold text-gray-800">{activePart.label}</h4>
                  </div>
                  <div className="border border-green-200 rounded-lg p-4">
                    <p className="font-semibold text-green-700 mb-1">Function:</p>
                    <p className="text-gray-700 leading-relaxed">{activePart.function}</p>
                  </div>
                </div>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-gray-400 border-2 border-dashed rounded-lg p-8 text-center">
                  <div className="text-5xl mb-3 opacity-50">🌱</div>
                  <p>Hover over any part of the plant to learn about its function.</p>
                </div>
              )}

              <div className="mt-6 grid grid-cols-2 gap-2">
                {plantParts.filter(p => p.id !== "leaf2").map(p => (
                  <div key={p.id} onMouseEnter={() => setHoveredPart(p.id)} onMouseLeave={() => setHoveredPart(null)}
                    className={`flex items-center gap-2 p-2 rounded-lg cursor-pointer border transition ${hoveredPart === p.id ? "border-green-400 " : "border-gray-200"}`}
                  >
                    <span className="text-xl">{p.icon}</span>
                    <span className="text-sm font-medium text-gray-700">{p.label}</span>
                  </div>
                ))}
              </div>
            </>
          )}

          {mode === "quiz" && (
            <>
              <h3 className="text-lg font-semibold mb-4 border-b pb-2">
                Label Quiz {quizPart ? `— Question ${quizCount + 1} of ${shuffledParts.length}` : "— Complete!"}
              </h3>
              
              {quizPart ? (
                <div className="flex-1">
                  <p className="text-gray-600 mb-5">
                    Look at the <strong className="text-purple-600">highlighted/pulsing</strong> part on the diagram. What is it called?
                  </p>

                  <div className="space-y-3 mb-6">
                    {QUIZ_MODE_LABELS.map(label => (
                      <button key={label} onClick={() => handleQuizAnswer(label)} disabled={!!quizFeedback}
                        className={`w-full py-3 px-4 rounded-lg font-semibold text-left border-2 transition-all ${
                          quizFeedback
                            ? label === quizPart.label
                              ? "bg-green-100 border-green-500 text-green-800"
                              : "bg-gray-100 border-gray-200 text-gray-400"
                            : "bg-white border-gray-200 hover:border-purple-400 hover:bg-purple-50 text-gray-800"
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>

                  {quizFeedback && (
                    <div className={`p-3 rounded-lg text-center font-bold ${quizFeedback === "correct" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                      {quizFeedback === "correct" ? "✅ Correct!" : `❌ The answer is: ${quizPart.label}`}
                    </div>
                  )}

                  <div className="mt-4 flex justify-between text-sm text-gray-500">
                    <span>Progress: {quizCount}/{shuffledParts.length}</span>
                    <span className="font-bold text-green-600">Score: {quizScore}</span>
                  </div>
                </div>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-center">
                  <div className="text-5xl mb-4">🎉</div>
                  <h4 className="text-2xl font-bold text-gray-800 mb-2">Quiz Complete!</h4>
                  <p className="text-gray-500 mb-6">
                    You scored <span className="text-green-600 font-bold text-xl">{quizScore}</span> out of <strong>{shuffledParts.length}</strong>
                  </p>
                  <div className="flex gap-3">
                    <button onClick={startQuiz} className="px-5 py-2 bg-orange-500 text-white rounded-full font-bold hover:bg-orange-600 transition">
                      Try Again
                    </button>
                    <button onClick={() => setMode("explore")} className="px-5 py-2 0 text-white rounded-full font-bold hover:bg-green-600 transition">
                      Back to Explore
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default HelpPlantParts;
