import React, { useState, useRef } from "react";

const TOSS_OPTIONS = [1, 10, 50, 100, 500];

const HelpProbabilityHeads = () => {
  const [numCoins, setNumCoins] = useState(1);
  const [tosses, setTosses] = useState(10);
  const [results, setResults] = useState(null);
  const [history, setHistory] = useState([]); // running total for Law of Large Numbers chart
  const [isAnimating, setIsAnimating] = useState(false);
  const [lastCoins, setLastCoins] = useState([]);

  const totalTossRef = useRef(0);
  const totalHeadsRef = useRef(0);

  const tossCoins = () => {
    setIsAnimating(true);
    setTimeout(() => {
      const outcomes = [];
      let heads = 0, tails = 0;
      const lastSet = [];

      for (let i = 0; i < tosses; i++) {
        const coinSet = Array.from({ length: numCoins }, () => Math.random() < 0.5 ? "H" : "T");
        const setHeads = coinSet.filter(c => c === "H").length;
        heads += setHeads;
        tails += numCoins - setHeads;
        if (i === tosses - 1) lastSet.push(...coinSet);
        outcomes.push({ i, coinSet, setHeads });
      }

      totalTossRef.current += tosses * numCoins;
      totalHeadsRef.current += heads;

      const expProb = (heads / (tosses * numCoins)).toFixed(4);
      setResults({ heads, tails, total: tosses * numCoins, expProb });
      setLastCoins(lastSet);

      // Update running history for chart (max 20 points)
      const runningProb = (totalHeadsRef.current / totalTossRef.current).toFixed(4);
      setHistory(prev => {
        const next = [...prev, { x: totalTossRef.current, p: parseFloat(runningProb) }];
        return next.slice(-20);
      });

      setIsAnimating(false);
    }, 300);
  };

  const reset = () => {
    setResults(null);
    setHistory([]);
    setLastCoins([]);
    totalTossRef.current = 0;
    totalHeadsRef.current = 0;
  };

  const theoretical = numCoins === 1 ? 0.5 : numCoins === 2 ? 0.5 : 0.5;

  // Chart dimensions
  const CW = 400, CH = 100;
  const maxX = history.length > 0 ? Math.max(...history.map(h => h.x)) : 1;

  return (
    <div className="p-6 rounded-lg max-w-4xl mx-auto border border-gray-200">
      <h2 className="text-2xl font-bold text-center mb-6 text-gray-800">🪙 Coin Toss Probability Lab</h2>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Controls */}
        <div className="bg-white rounded-xl shadow-sm border p-5 flex flex-col gap-5">
          <h3 className="font-semibold text-gray-700 border-b pb-2">Settings</h3>

          <div>
            <p className="text-sm font-medium text-gray-600 mb-2">Number of Coins:</p>
            <div className="flex gap-2">
              {[1, 2, 3].map(n => (
                <button key={n} onClick={() => { setNumCoins(n); reset(); }}
                  className={`flex-1 py-2 rounded-lg font-bold transition-all border ${numCoins === n ? "bg-purple-600 text-white border-purple-700" : "bg-white border-gray-200 text-gray-700 hover:bg-purple-50"}`}>
                  {n} {n === 1 ? "Coin" : "Coins"}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-sm font-medium text-gray-600 mb-2">Number of Tosses:</p>
            <div className="flex flex-wrap gap-2">
              {TOSS_OPTIONS.map(n => (
                <button key={n} onClick={() => setTosses(n)}
                  className={`px-3 py-1.5 rounded-full text-sm font-bold transition-all ${tosses === n ? "bg-orange-500 text-white shadow" : "bg-white border text-gray-600 hover:bg-orange-50"}`}>
                  {n}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2 text-sm">
            <div className="flex justify-between bg-blue-50 px-3 py-2 rounded border border-blue-100">
              <span>Theoretical P(Head)</span>
              <span className="font-bold text-blue-700">0.5000 (50%)</span>
            </div>
            <div className="flex justify-between px-3 py-2 rounded">
              <span>Total Trials So Far</span>
              <span className="font-bold">{totalTossRef.current}</span>
            </div>
          </div>

          <div className="flex flex-col gap-2 mt-auto">
            <button onClick={tossCoins} disabled={isAnimating}
              className="w-full py-3 bg-purple-600 text-white rounded-xl font-bold hover:bg-purple-700 transition disabled:opacity-50 shadow-md text-lg">
              {isAnimating ? "Tossing..." : "🪙 Toss Coins!"}
            </button>
            <button onClick={reset} className="w-full py-2 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300">
              Reset All
            </button>
          </div>
        </div>

        {/* Results */}
        <div className="lg:col-span-2 flex flex-col gap-4">

          {/* Coin display */}
          <div className="bg-white rounded-xl shadow-sm border p-5">
            <h3 className="font-semibold text-gray-700 mb-3 border-b pb-2">Last Toss Result</h3>
            {lastCoins.length > 0 ? (
              <div className="flex flex-wrap gap-3 justify-center py-2">
                {lastCoins.map((c, i) => (
                  <div key={i} className={`w-14 h-14 rounded-full flex items-center justify-center text-xl font-bold shadow-md border-4 transition-all ${c === "H" ? "bg-yellow-400 border-yellow-600 text-yellow-900" : "bg-gray-300 border-gray-500 text-gray-800"}`}>
                    {c}
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex items-center justify-center h-20 text-gray-400">Press "Toss Coins!" to begin</div>
            )}
          </div>

          {/* Stats */}
          {results && (
            <div className="bg-white rounded-xl shadow-sm border p-5">
              <h3 className="font-semibold text-gray-700 mb-3 border-b pb-2">Results — {tosses} Toss{tosses > 1 ? "es" : ""} × {numCoins} Coin{numCoins > 1 ? "s" : ""}</h3>
              <div className="grid grid-cols-3 gap-3 mb-4 text-center text-sm">
                <div className="bg-yellow-50 rounded-lg p-3 border border-yellow-100">
                  <p className="text-yellow-600 font-medium">Heads</p>
                  <p className="text-2xl font-bold text-yellow-800">{results.heads}</p>
                </div>
                <div className="rounded-lg p-3 border">
                  <p className="text-gray-600 font-medium">Tails</p>
                  <p className="text-2xl font-bold text-gray-800">{results.tails}</p>
                </div>
                <div className="bg-purple-50 rounded-lg p-3 border border-purple-100">
                  <p className="text-purple-600 font-medium">Total</p>
                  <p className="text-2xl font-bold text-purple-800">{results.total}</p>
                </div>
              </div>

              {/* Probability bars */}
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600">Experimental P(Head)</span>
                    <span className="font-bold text-green-700">{(results.expProb * 100).toFixed(1)}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-4">
                    <div className="0 h-4 rounded-full transition-all duration-500" style={{ width: `${results.expProb * 100}%` }}></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600">Theoretical P(Head)</span>
                    <span className="font-bold text-blue-700">50.0%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-4">
                    <div className="bg-blue-500 h-4 rounded-full" style={{ width: "50%" }}></div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Law of Large Numbers Chart */}
          {history.length > 1 && (
            <div className="bg-white rounded-xl shadow-sm border p-5">
              <h3 className="font-semibold text-gray-700 mb-1 border-b pb-2">📈 Law of Large Numbers</h3>
              <p className="text-xs text-gray-500 mb-3">Running experimental probability converging to 0.5</p>
              <svg viewBox={`0 0 ${CW} ${CH}`} className="w-full rounded bg-slate-50 border">
                {/* 50% line */}
                <line x1="0" y1={CH / 2} x2={CW} y2={CH / 2} stroke="#3b82f6" strokeWidth="1.5" strokeDasharray="5 4" />
                <text x={CW - 28} y={CH / 2 - 4} fontSize="9" fill="#3b82f6">50%</text>

                {/* Data polyline */}
                <polyline
                  points={history.map((h, i) => `${(i / (history.length - 1)) * (CW - 10) + 5},${CH - (h.p * CH)}`).join(" ")}
                  fill="none" stroke="#16a34a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                />
                {history.map((h, i) => (
                  <circle key={i} cx={(i / (history.length - 1)) * (CW - 10) + 5} cy={CH - h.p * CH} r="3" fill="#16a34a" />
                ))}
              </svg>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default HelpProbabilityHeads;
