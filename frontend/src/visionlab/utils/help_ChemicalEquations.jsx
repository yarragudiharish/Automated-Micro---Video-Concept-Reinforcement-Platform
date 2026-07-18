import React, { useState, useEffect } from "react";

const HelpChemicalEquations = () => {
  const [selectedReaction, setSelectedReaction] = useState(0);
  
  const reactions = [
    {
      id: "water",
      name: "Formation of Water",
      reactants: [
        { formula: "H₂", elementCount: { H: 2 }, coeff: 1 },
        { formula: "O₂", elementCount: { O: 2 }, coeff: 1 }
      ],
      products: [
        { formula: "H₂O", elementCount: { H: 2, O: 1 }, coeff: 1 }
      ]
    },
    {
      id: "ammonia",
      name: "Haber Process (Ammonia)",
      reactants: [
        { formula: "N₂", elementCount: { N: 2 }, coeff: 1 },
        { formula: "H₂", elementCount: { H: 2 }, coeff: 1 }
      ],
      products: [
        { formula: "NH₃", elementCount: { N: 1, H: 3 }, coeff: 1 }
      ]
    },
    {
      id: "combustion",
      name: "Combustion of Methane",
      reactants: [
        { formula: "CH₄", elementCount: { C: 1, H: 4 }, coeff: 1 },
        { formula: "O₂", elementCount: { O: 2 }, coeff: 1 }
      ],
      products: [
        { formula: "CO₂", elementCount: { C: 1, O: 2 }, coeff: 1 },
        { formula: "H₂O", elementCount: { H: 2, O: 1 }, coeff: 1 }
      ]
    }
  ];

  const [currentReactants, setCurrentReactants] = useState(reactions[0].reactants);
  const [currentProducts, setCurrentProducts] = useState(reactions[0].products);
  const [isBalanced, setIsBalanced] = useState(false);

  useEffect(() => {
    setCurrentReactants(JSON.parse(JSON.stringify(reactions[selectedReaction].reactants)));
    setCurrentProducts(JSON.parse(JSON.stringify(reactions[selectedReaction].products)));
  }, [selectedReaction]);

  useEffect(() => {
    checkBalance();
  }, [currentReactants, currentProducts]);

  const updateCoeff = (side, index, delta) => {
    if (side === 'reactants') {
      const newR = [...currentReactants];
      newR[index].coeff = Math.max(1, newR[index].coeff + delta);
      setCurrentReactants(newR);
    } else {
      const newP = [...currentProducts];
      newP[index].coeff = Math.max(1, newP[index].coeff + delta);
      setCurrentProducts(newP);
    }
  };

  const getAtomCounts = (molecules) => {
    const counts = {};
    molecules.forEach(mol => {
      Object.entries(mol.elementCount).forEach(([el, count]) => {
        counts[el] = (counts[el] || 0) + (count * mol.coeff);
      });
    });
    return counts;
  };

  const checkBalance = () => {
    const rCounts = getAtomCounts(currentReactants);
    const pCounts = getAtomCounts(currentProducts);
    
    let balanced = true;
    const allElements = new Set([...Object.keys(rCounts), ...Object.keys(pCounts)]);
    
    allElements.forEach(el => {
      if (rCounts[el] !== pCounts[el]) {
        balanced = false;
      }
    });
    
    setIsBalanced(balanced);
  };

  const rCounts = getAtomCounts(currentReactants);
  const pCounts = getAtomCounts(currentProducts);
  const allElements = Array.from(new Set([...Object.keys(rCounts), ...Object.keys(pCounts)]));

  return (
    <div className="p-6 rounded-lg w-full max-w-4xl mx-auto border border-gray-200">
      <h2 className="text-2xl font-bold text-center mb-6 text-gray-800">Chemical Equation Balancer</h2>
      
      <div className="mb-6 flex justify-center gap-4">
        {reactions.map((r, i) => (
          <button
            key={i}
            onClick={() => setSelectedReaction(i)}
            className={`px-4 py-2 rounded-md font-semibold transition ${selectedReaction === i ? 'bg-blue-600 text-white shadow-md' : 'bg-white border text-gray-600 hover:bg-gray-100'}`}
          >
            {r.name}
          </button>
        ))}
      </div>

      <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100 mb-8">
        
        {/* The Equation */}
        <div className="flex flex-wrap items-center justify-center gap-4 text-3xl font-mono mb-12">
          {/* Reactants */}
          <div className="flex items-center gap-2">
            {currentReactants.map((r, i) => (
              <React.Fragment key={`r-${i}`}>
                {i > 0 && <span className="text-gray-400 font-bold">+</span>}
                <div className="flex flex-col items-center">
                  <div className="flex items-center gap-1 bg-blue-50 px-3 py-2 rounded-lg border border-blue-200 shadow-inner">
                    <span className="font-bold text-blue-600">{r.coeff > 1 ? r.coeff : ''}</span>
                    <span className="text-gray-800">{r.formula}</span>
                  </div>
                  <div className="flex gap-1 mt-2">
                    <button onClick={() => updateCoeff('reactants', i, -1)} className="w-8 h-8 rounded-full bg-gray-200 hover:bg-gray-300 font-bold text-sm">-</button>
                    <button onClick={() => updateCoeff('reactants', i, 1)} className="w-8 h-8 rounded-full bg-gray-200 hover:bg-gray-300 font-bold text-sm">+</button>
                  </div>
                </div>
              </React.Fragment>
            ))}
          </div>

          <div className="px-4 text-gray-400 font-bold">➔</div>

          {/* Products */}
          <div className="flex items-center gap-2">
            {currentProducts.map((p, i) => (
              <React.Fragment key={`p-${i}`}>
                {i > 0 && <span className="text-gray-400 font-bold">+</span>}
                <div className="flex flex-col items-center">
                  <div className="flex items-center gap-1 px-3 py-2 rounded-lg border border-green-200 shadow-inner">
                    <span className="font-bold text-green-600">{p.coeff > 1 ? p.coeff : ''}</span>
                    <span className="text-gray-800">{p.formula}</span>
                  </div>
                  <div className="flex gap-1 mt-2">
                    <button onClick={() => updateCoeff('products', i, -1)} className="w-8 h-8 rounded-full bg-gray-200 hover:bg-gray-300 font-bold text-sm">-</button>
                    <button onClick={() => updateCoeff('products', i, 1)} className="w-8 h-8 rounded-full bg-gray-200 hover:bg-gray-300 font-bold text-sm">+</button>
                  </div>
                </div>
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* The Balance Scales */}
        <div className="p-6 rounded-lg border">
          <h3 className="text-center font-semibold text-gray-700 mb-4">Atom Counter (Law of Conservation of Mass)</h3>
          
          <div className="grid grid-cols-3 gap-4 text-center font-bold mb-2 text-sm text-gray-500">
            <div>Reactants (Left)</div>
            <div>Element</div>
            <div>Products (Right)</div>
          </div>

          {allElements.map(el => {
            const left = rCounts[el] || 0;
            const right = pCounts[el] || 0;
            const isMatched = left === right;

            return (
              <div key={el} className="grid grid-cols-3 gap-4 items-center mb-3">
                <div className="flex justify-end">
                  <div className={`px-4 py-1 rounded-l-md font-mono text-lg border-y border-l ${isMatched ? 'bg-green-100 border-green-300 text-green-800' : 'bg-red-100 border-red-300 text-red-800'}`}>
                    {left}
                  </div>
                </div>
                <div className="text-xl font-bold text-gray-800 bg-white border py-1 rounded shadow-sm z-10">{el}</div>
                <div className="flex justify-start">
                  <div className={`px-4 py-1 rounded-r-md font-mono text-lg border-y border-r ${isMatched ? 'bg-green-100 border-green-300 text-green-800' : 'bg-red-100 border-red-300 text-red-800'}`}>
                    {right}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Result Message */}
        <div className={`mt-8 p-4 rounded-xl text-center border-2 transition-all ${isBalanced ? 'border-green-400 shadow-[0_0_15px_rgba(74,222,128,0.5)]' : 'bg-red-50 border-red-200 opacity-80'}`}>
          {isBalanced ? (
            <div>
              <h3 className="text-2xl font-bold text-green-600 mb-1">🎉 Perfectly Balanced!</h3>
              <p className="text-green-800">The law of conservation of mass is satisfied.</p>
            </div>
          ) : (
            <div>
              <h3 className="text-xl font-bold text-red-600 mb-1">⚖️ Unbalanced Equation</h3>
              <p className="text-red-800">Adjust the coefficients so that the number of atoms matches on both sides.</p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default HelpChemicalEquations;
