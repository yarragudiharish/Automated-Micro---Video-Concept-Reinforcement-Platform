import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle, XCircle, AlertCircle, Droplets, Magnet, Sparkles, Filter, Beaker } from "lucide-react";

const mixtures = [
  { 
    id: "sand_water", 
    name: "Sand + Water", 
    correctTechnique: "filtration",
    description: "Insoluble solid mixed with a liquid.",
    icon1: "bg-yellow-600", // Sand
    icon2: "bg-blue-400", // Water
    particle1: "sand",
    particle2: "water",
  },
  { 
    id: "salt_water", 
    name: "Salt + Water", 
    correctTechnique: "evaporation",
    description: "Soluble solid dissolved in a liquid.",
    icon1: "bg-white border border-gray-300", // Salt
    icon2: "bg-blue-400", // Water
    particle1: "salt",
    particle2: "water",
  },
  { 
    id: "iron_sand", 
    name: "Iron Filings + Sand", 
    correctTechnique: "magnetic",
    description: "Magnetic material mixed with non-magnetic material.",
    icon1: "bg-gray-800", // Iron
    icon2: "bg-yellow-600", // Sand
    particle1: "iron",
    particle2: "sand",
  },
  { 
    id: "oil_water", 
    name: "Oil + Water", 
    correctTechnique: "decantation",
    description: "Two immiscible liquids with different densities.",
    icon1: "bg-yellow-400", // Oil
    icon2: "bg-blue-400", // Water
    particle1: "oil",
    particle2: "water",
  },
];

const techniques = [
  { id: "filtration", name: "Filtration", icon: <Filter className="w-5 h-5" />, desc: "Uses a filter paper to separate insoluble solids from liquids." },
  { id: "evaporation", name: "Evaporation", icon: <Sparkles className="w-5 h-5" />, desc: "Heats the mixture to evaporate the liquid, leaving the solid behind." },
  { id: "magnetic", name: "Magnetic Separation", icon: <Magnet className="w-5 h-5" />, desc: "Uses a magnet to attract magnetic materials from a mixture." },
  { id: "decantation", name: "Decantation", icon: <Droplets className="w-5 h-5" />, desc: "Pours off a lighter liquid from a heavier liquid or settled solid." },
];

const Particle = ({ type, x, y, size = 12 }) => {
  const styles = {
    sand: "bg-yellow-600 rounded-sm",
    water: "bg-blue-400 rounded-full opacity-70",
    salt: "bg-white border border-gray-300 rounded-sm shadow-sm",
    iron: "bg-gray-800 rounded-sm",
    oil: "bg-yellow-400 rounded-full opacity-80",
  };

  return (
    <motion.div
      className={`absolute ${styles[type]}`}
      style={{ width: size, height: size, left: `${x}%`, top: `${y}%` }}
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0, opacity: 0 }}
    />
  );
};

const HelpSeparationOfMixtures = () => {
  const [selectedMixture, setSelectedMixture] = useState("");
  const [selectedTechnique, setSelectedTechnique] = useState("");
  const [status, setStatus] = useState("idle"); // idle, processing, success, fail
  
  // Generate random particles for the beaker visual
  const [particles, setParticles] = useState([]);

  const generateParticles = (mixId) => {
    const mix = mixtures.find(m => m.id === mixId);
    if (!mix) return;
    
    const newParticles = [];
    for (let i = 0; i < 30; i++) {
      newParticles.push({
        id: `p1-${i}`,
        type: mix.particle1,
        x: 10 + Math.random() * 80,
        y: 40 + Math.random() * 50,
        isSeparated: false
      });
      newParticles.push({
        id: `p2-${i}`,
        type: mix.particle2,
        x: 10 + Math.random() * 80,
        y: 40 + Math.random() * 50,
        isSeparated: false
      });
    }
    setParticles(newParticles);
  };

  const handleMixtureSelect = (id) => {
    setSelectedMixture(id);
    setStatus("idle");
    generateParticles(id);
  };

  const handleSeparate = () => {
    if (!selectedMixture || !selectedTechnique) return;
    
    setStatus("processing");

    setTimeout(() => {
      const mixture = mixtures.find(m => m.id === selectedMixture);
      
      if (mixture.correctTechnique === selectedTechnique) {
        setStatus("success");
        // Separate the particles
        setParticles(prev => prev.map(p => {
          if (p.type === mixture.particle1) {
            return { ...p, isSeparated: true, x: 10 + Math.random() * 80, y: -80 + Math.random() * 40 };
          }
          return p;
        }));
      } else {
        setStatus("fail");
      }
    }, 2000);
  };

  const activeMix = mixtures.find(m => m.id === selectedMixture);
  const activeTech = techniques.find(t => t.id === selectedTechnique);

  return (
    <div className="p-8 bg-white rounded-2xl shadow-xl max-w-6xl mx-auto border border-gray-100">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600 mb-2">
          Interactive Separation Simulator
        </h2>
        <p className="text-gray-500">Apply physical methods to isolate mixture components</p>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Controls */}
        <div className="lg:col-span-5 space-y-6">
          <div className="p-6 rounded-xl border border-gray-200">
            <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
              <span className="bg-blue-600 text-white w-6 h-6 rounded-full flex items-center justify-center text-sm">1</span>
              Select Mixture
            </h3>
            <div className="space-y-3">
              {mixtures.map(mix => (
                <button
                  key={mix.id}
                  onClick={() => handleMixtureSelect(mix.id)}
                  className={`w-full text-left p-4 rounded-lg border-2 transition-all duration-300 ${
                    selectedMixture === mix.id 
                      ? 'bg-blue-50 border-blue-500 shadow-md transform scale-[1.02]' 
                      : 'bg-white border-gray-200 hover:border-blue-300 hover:shadow-sm'
                  }`}
                >
                  <div className="flex justify-between items-center">
                    <span className="font-semibold text-gray-800">{mix.name}</span>
                    <div className="flex gap-1">
                      <span className={`w-4 h-4 rounded-full shadow-sm ${mix.icon1}`}></span>
                      <span className={`w-4 h-4 rounded-full shadow-sm ${mix.icon2}`}></span>
                    </div>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">{mix.description}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="p-6 rounded-xl border border-gray-200">
            <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
              <span className="bg-purple-600 text-white w-6 h-6 rounded-full flex items-center justify-center text-sm">2</span>
              Choose Technique
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {techniques.map(t => (
                <button
                  key={t.id}
                  onClick={() => { setSelectedTechnique(t.id); if(status !== 'processing') setStatus("idle"); }}
                  className={`p-3 rounded-lg border-2 flex flex-col items-center justify-center text-center gap-2 transition-all duration-300 ${
                    selectedTechnique === t.id 
                      ? 'bg-purple-50 border-purple-500 shadow-md' 
                      : 'bg-white border-gray-200 hover:border-purple-300 hover:shadow-sm'
                  }`}
                >
                  <div className={`${selectedTechnique === t.id ? 'text-purple-600' : 'text-gray-500'}`}>
                    {t.icon}
                  </div>
                  <span className="font-medium text-sm text-gray-800">{t.name}</span>
                </button>
              ))}
            </div>
          </div>

          <motion.button 
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleSeparate}
            disabled={!selectedMixture || !selectedTechnique || status === "processing"}
            className="w-full bg-gradient-to-r from-orange-500 to-red-500 text-white py-4 px-4 rounded-xl font-bold shadow-lg hover:shadow-xl transition disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2"
          >
            {status === "processing" ? (
              <motion.div 
                animate={{ rotate: 360 }} 
                transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
              >
                <Beaker className="w-6 h-6" />
              </motion.div>
            ) : (
              "Run Experiment"
            )}
          </motion.button>
        </div>

        {/* Right Column: Visualization */}
        <div className="lg:col-span-7 bg-gray-900 rounded-xl relative overflow-hidden flex flex-col items-center justify-center min-h-[500px] border-4 border-gray-800 shadow-2xl">
          {/* Lab Background Grid */}
          <div className="absolute inset-0 opacity-10 bg-[linear-gradient(#fff_1px,transparent_1px),linear-gradient(90deg,#fff_1px,transparent_1px)] bg-[size:20px_20px]"></div>

          {!selectedMixture ? (
            <div className="text-gray-400 flex flex-col items-center z-10">
              <Beaker className="w-16 h-16 mb-4 opacity-50" />
              <p className="text-xl">Select a mixture to setup the lab apparatus.</p>
            </div>
          ) : (
            <div className="relative w-full h-full flex items-center justify-center z-10 p-8">
              
              {/* Primary Beaker */}
              <div className="relative w-64 h-80 border-4 border-t-0 border-white/30 rounded-b-3xl bg-blue-900/20 backdrop-blur-sm flex flex-col justify-end overflow-visible">
                
                {/* Liquid Level Indicator */}
                <div className="absolute top-10 left-[-15px] text-xs text-white/50 border-b border-white/30 w-10 text-right pr-1">400ml</div>
                <div className="absolute top-32 left-[-15px] text-xs text-white/50 border-b border-white/30 w-10 text-right pr-1">200ml</div>
                
                {/* Particles Container */}
                <div className="relative w-full h-full overflow-visible">
                  <AnimatePresence>
                    {particles.map(p => (
                      <motion.div
                        key={p.id}
                        initial={false}
                        animate={{ 
                          x: p.isSeparated ? (p.x - 50) * 3 : 0, 
                          y: p.isSeparated ? -300 : 0,
                          opacity: p.isSeparated ? (status === 'success' ? 1 : 0) : 1
                        }}
                        transition={{ 
                          type: "spring", 
                          stiffness: 40, 
                          damping: 15,
                          mass: 1 + Math.random() 
                        }}
                        className="absolute w-full h-full"
                      >
                        <Particle type={p.type} x={p.x} y={p.y} />
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>

                {/* Apparatus Overlays based on Technique */}
                <AnimatePresence>
                  {status === 'processing' && activeTech && (
                    <motion.div 
                      initial={{ opacity: 0, y: -50 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="absolute inset-x-0 -top-24 flex justify-center pointer-events-none"
                    >
                      {activeTech.id === 'filtration' && (
                        <div className="flex flex-col items-center">
                          <Filter className="w-20 h-20 text-gray-300 drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]" />
                          <div className="w-1 h-32 bg-gray-300/50 mt-2"></div>
                        </div>
                      )}
                      {activeTech.id === 'magnetic' && (
                        <motion.div animate={{ x: [-20, 20, -20] }} transition={{ repeat: Infinity, duration: 2 }}>
                          <Magnet className="w-24 h-24 text-red-500 drop-shadow-[0_0_15px_rgba(239,68,68,0.8)]" />
                        </motion.div>
                      )}
                      {activeTech.id === 'evaporation' && (
                        <div className="absolute -bottom-96 flex flex-col items-center">
                          <motion.div 
                            animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }} 
                            transition={{ repeat: Infinity, duration: 1 }}
                            className="w-32 h-16 bg-gradient-to-t from-orange-600 to-yellow-300 rounded-full blur-xl mix-blend-screen"
                          />
                        </div>
                      )}
                      {activeTech.id === 'decantation' && (
                        <motion.div animate={{ rotate: -20 }} className="absolute -left-32 top-32">
                          <div className="w-24 h-32 border-4 border-t-0 border-white/40 rounded-b-xl border-l-transparent transform -rotate-45"></div>
                        </motion.div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Status Overlay */}
              <AnimatePresence>
                {(status === "success" || status === "fail") && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.8, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    className={`absolute bottom-8 left-8 right-8 p-6 rounded-xl border-2 shadow-2xl backdrop-blur-md flex items-start gap-4 ${
                      status === "success" 
                        ? "bg-green-900/80 border-green-400 text-green-100" 
                        : "bg-red-900/80 border-red-400 text-red-100"
                    }`}
                  >
                    {status === "success" ? <CheckCircle className="w-10 h-10 text-green-400 shrink-0" /> : <XCircle className="w-10 h-10 text-red-400 shrink-0" />}
                    <div>
                      <h4 className="text-xl font-bold mb-1">
                        {status === "success" ? "Separation Successful!" : "Separation Failed!"}
                      </h4>
                      <p className="text-sm opacity-90 leading-relaxed">
                        {status === "success" 
                          ? `The ${activeMix.name} mixture was perfectly separated using ${activeTech.name}. This works because the components have different physical properties suitable for this method.` 
                          : `${activeTech.name} cannot separate ${activeMix.name}. The components do not have the right physical differences (like solubility or magnetism) for this technique. Try another method!`}
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default HelpSeparationOfMixtures;
