import React, { useState } from "react";
import PropTypes from "prop-types";
import {
  Routes,
  Route,
  Navigate,
  useNavigate,
} from "react-router-dom";
import {
  Search,
  Beaker,
  Brain,
  Atom,
  Calculator,
  ChevronRight,
  Download,
  ChevronDown,
} from "lucide-react";
import Physics from "./components/Physics";
import Chemistry from "./components/Chemistry";
import ComputerScience from "./components/ComputerScience";
import Math from "./components/Math";

import Login from "./components/Login";
import Navbar from "../components/Navbar";
// DndProvider removed from here, provided in main App
import ElectrolysisExperiment from "./utils/ElectrolysisOfWater";
import PhScaleSimulator from "./utils/PhScaleSimulator";

import FeaturedSimulations from "./components/FeaturedSimulations";
import Reflection from "./utils/Reflection";
import Refraction from "./utils/Refraction";
import PythagorasTheorem from "./utils/Pythagoras";
import AcidBaseTitrationSimulator from "./utils/AcidBaseTitrationSimulator";
import OhmsLawSimulator from "./utils/OhmsLawExperiment";
import HookesLawExperiment from "./utils/HookesLawExperiment";
import SimplePendulumExperiment from "./utils/SimplePendulumExperiment";
import LinearSearchExperiment from "./utils/LinearSearchExperiment";
import BinarySearchExperiment from "./utils/BinarySearchExperiment";
import BubbleSortExperiment from "./utils/BubbleSort.Experiment";
import InterestCalculator from "./utils/InterestCalculator";
import QuadraticEquationAnalyzer from "./utils/QuadraticEquationAnalyzer";
import AreaPerimeterCalculator from "./utils/AreaPerimeterCalculator";
import Register from "./components/Register";
import RealisticCylinderBowlExperiment from "./utils/RealisticCylinderBowlExperiment";
import IronCopperSulphateExperiment from "./utils/IronCopperSulphateReaction";
import ChemicalReactionsExperiment from "./utils/ChemicalReactionsAndObservations";
import SeparationOfMixturesExperiment from "./utils/SeparationOfMixtures";
import WaterPurificationExperiment from "./utils/WaterPurificationTechniques";
import AcidBaseIndicatorsExperiment from "./utils/AcidBaseIndicators";
import MetalsAndNonMetalsExperiment from "./utils/MetalsAndNonMetals";
import ChemicalReactionsAndEquations from "./utils/ChemicalReactionsAndEquations";
import AcidsBasesAndSaltsExperiment from "./utils/AcidsBasesAndSalts";
import PeriodicClassificationExperiment from "./utils/PeriodicClassification";
import TypesOfSubstancesExperiment from "./utils/TypesOfSubstances";
import PlantPartsIdentification from "./utils/PlantPartsIdentification";
import SeriesAndParallelCircuits from "./utils/SeriesAndParallelCircuits";
import VelocityOfPulseInString from "./utils/VelocityOfPulseInString";
import FocalLengthMirrors from "./utils/FocalLengthMirrors";
import DensityDetermination from "./utils/DensityDetermination";
import TriangleSimilarity from "./utils/TriangleSimilarity";
import TrigonometricRatios from "./utils/TrigonometricRatios";
import VolumeAndSurfaceAreaOfSpheres from "./utils/VolumeAndSurfaceAreaOfSpheres";
import GraphingLinearEquations from "./utils/GraphingLinearEquations";
import ProbabilityInHeadGames from "./utils/ProbabilityInHeadGames";
import PhotosynthesisSimulator from "./utils/PhotosynthesisSimulator";
import CellDivisionSimulator from "./utils/CellDivisionSimulator";
import DigestiveSystemSimulator from "./utils/DigestiveSystemSimulator";
import ProjectileMotion from "./utils/ProjectileMotion";
import ElectromagneticInduction from "./utils/ElectromagneticInduction";
import CombustionReaction from "./utils/CombustionReaction";
import NotFound from "./components/NotFound";

function SimulationCard({ title, image, subject, grade }) {
  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden transition-transform hover:scale-105">
      <img src={image} alt={title} className="w-full h-48 object-cover" />
      <div className="p-4">
        <h3 className="font-bold text-lg mb-2">{title}</h3>
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <span className="bg-blue-100 px-2 py-1 rounded">{subject}</span>
          <span className="bg-green-100 px-2 py-1 rounded">{grade}</span>
        </div>
      </div>
    </div>
  );
}

SimulationCard.propTypes = {
  title: PropTypes.string.isRequired,
  image: PropTypes.string.isRequired,
  subject: PropTypes.string.isRequired,
  grade: PropTypes.string.isRequired,
};

function DropdownMenu({ title, items }) {
  const navigate = useNavigate();

  const handleItemClick = (item) => {
    const routeMap = {
      Physics: "/physics",
      Chemistry: "/chemistry",
      Math: "/math",
      ComputerScience: "/ComputerScience",
    };

    if (routeMap[item]) {
      navigate(routeMap[item]);
    }
  };

  return (
    <div className="relative group">
      <button
        className="flex items-center gap-2 text-white 
                   py-2 px-3 rounded-md 
                   transition-all duration-300 
                   hover:bg-white/20 
                   hover:shadow-lg 
                   hover:scale-105"
      >
        {title}
        <ChevronDown
          className="w-4 h-4 transition-transform duration-300 
                     group-hover:rotate-180"
        />
      </button>
      <div
        className="absolute top-full left-0 mt-4 w-64 
                   bg-white text-gray-800 
                   rounded-xl 
                   shadow-2xl 
                   border border-gray-200 
                   overflow-hidden 
                   transition-all duration-300 
                   opacity-0 invisible 
                   group-hover:opacity-100 group-hover:visible
                   transform origin-top 
                   scale-95 group-hover:scale-100"
      >
        {items.map((item, index) => (
          <button
            key={index}
            onClick={() => handleItemClick(item)}
            className="block w-full text-left px-4 py-3 
                       transition-all duration-300 
                       hover:bg-blue-100 
                       hover:text-blue-800 
                       hover:pl-6 
                       border-b border-gray-100 
                       last:border-b-0 
                       group/item"
          >
            <span className="transition-all duration-300 group-hover/item:ml-2">
              {item}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

DropdownMenu.propTypes = {
  title: PropTypes.string.isRequired,
  items: PropTypes.arrayOf(PropTypes.string).isRequired,
  isOpen: PropTypes.bool.isRequired,
  onToggle: PropTypes.func.isRequired,
};

function HomePage() {
  const navigate = useNavigate();

  return (
    <div className="page-container">
      <Navbar />

      <main className="main-content">
        {/* Subject Categories */}
        <div className="mb-16">
          <h2 className="text-2xl md:text-3xl font-bold mb-8 text-center text-slate-800">
            Browse by Subject
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="flex items-center gap-4 p-6 bg-white/80 backdrop-blur-md rounded-2xl shadow-sm border border-slate-100 hover:shadow-md hover:-translate-y-1 transition-all cursor-pointer" onClick={() => navigate("/chemistry")}>
              <div className="bg-purple-100 p-3 rounded-xl">
                <Beaker className="w-8 h-8 text-purple-600" />
              </div>
              <div>
                <h3 className="font-bold text-slate-800">Chemistry</h3>
                <p className="text-sm text-slate-500">simulations</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4 p-6 bg-white/80 backdrop-blur-md rounded-2xl shadow-sm border border-slate-100 hover:shadow-md hover:-translate-y-1 transition-all cursor-pointer" onClick={() => navigate("/physics")}>
              <div className="bg-blue-100 p-3 rounded-xl">
                <Atom className="w-8 h-8 text-blue-600" />
              </div>
              <div>
                <h3 className="font-bold text-slate-800">Physics</h3>
                <p className="text-sm text-slate-500">simulations</p>
              </div>
            </div>

            <div className="flex items-center gap-4 p-6 bg-white/80 backdrop-blur-md rounded-2xl shadow-sm border border-slate-100 hover:shadow-md hover:-translate-y-1 transition-all cursor-pointer" onClick={() => navigate("/ComputerScience")}>
              <div className="bg-green-100 p-3 rounded-xl">
                <Brain className="w-8 h-8 text-green-600" />
              </div>
              <div>
                <h3 className="font-bold text-slate-800">Computer Science</h3>
                <p className="text-sm text-slate-500">simulations</p>
              </div>
            </div>

            <div className="flex items-center gap-4 p-6 bg-white/80 backdrop-blur-md rounded-2xl shadow-sm border border-slate-100 hover:shadow-md hover:-translate-y-1 transition-all cursor-pointer" onClick={() => navigate("/math")}>
              <div className="bg-red-100 p-3 rounded-xl">
                <Calculator className="w-8 h-8 text-red-600" />
              </div>
              <div>
                <h3 className="font-bold text-slate-800">Math</h3>
                <p className="text-sm text-slate-500">simulations</p>
              </div>
            </div>
          </div>
        </div>

        <div className="mb-12">
          <FeaturedSimulations />
        </div>
      </main>
    </div>
  );
}

function VisionLabRoutes() {
  return (
    <Routes>
      <Route path="/simulations" element={<HomePage />} />
      <Route path="/physics" element={<Physics />} />
      <Route path="/chemistry" element={<Chemistry />} />
      <Route path="/computerscience" element={<ComputerScience />} />
      <Route path="/math" element={<Math />} />

      <Route
        path="/math/pythagorean-theorem"
        element={<PythagorasTheorem />}
      />
      <Route
        path="/math/interest-calculator"
        element={<InterestCalculator />}
      />
      <Route
        path="/math/quadratic-equation-analyzer"
        element={<QuadraticEquationAnalyzer />}
      />
      <Route
        path="/math/area-perimeter-calculator-"
        element={<AreaPerimeterCalculator />}
      />

      <Route
        path="/chemistry/ph-scale-simulator"
        element={<PhScaleSimulator />}
      />
      <Route
        path="/chemistry/acid-base-titration"
        element={<AcidBaseTitrationSimulator />}
      />
      <Route
        path="/chemistry/realistic-cylinder-bowl-experiment"
        element={<RealisticCylinderBowlExperiment />}
      />
      <Route
        path="/chemistry/electrolysis-of-water"
        element={<ElectrolysisExperiment />}
      />
      <Route
        path="/chemistry/iron-copper-sulphate-reaction"
        element={<IronCopperSulphateExperiment />}
      />
      <Route
        path="/chemistry/chemical-reactions-and-observations"
        element={<ChemicalReactionsExperiment />}
      />
      <Route
        path="/chemistry/separation-of-mixtures"
        element={<SeparationOfMixturesExperiment />}
      />
      <Route
        path="/chemistry/water-purification-techniques"
        element={<WaterPurificationExperiment />}
      />
      <Route
        path="/chemistry/acid-base-indicators"
        element={<AcidBaseIndicatorsExperiment />}
      />
      <Route
        path="/chemistry/metals-and-non-metals"
        element={<MetalsAndNonMetalsExperiment />}
      />
      <Route
        path="/chemistry/chemical-reactions-and-equations"
        element={<ChemicalReactionsAndEquations />}
      />
      <Route
        path="/chemistry/acids,-bases,-and-salts"
        element={<AcidsBasesAndSaltsExperiment />}
      />
      <Route
        path="/chemistry/periodic-classification-of-elements"
        element={<PeriodicClassificationExperiment />}
      />
      <Route
        path="/chemistry/types-of-substances"
        element={<TypesOfSubstancesExperiment />}
      />
      <Route
        path="/chemistry/plant-parts-identification"
        element={<PlantPartsIdentification />}
      />
      <Route
        path="/physics/series-and-parallel-circuits"
        element={<SeriesAndParallelCircuits />}
      />
      <Route
        path="/physics/velocity-of-a-pulse-in-a-string"
        element={<VelocityOfPulseInString />}
      />
      <Route
        path="/physics/focal-length-of-concave-and-convex-mirrors"
        element={<FocalLengthMirrors />}
      />
      <Route
        path="/physics/density-determination"
        element={<DensityDetermination />}
      />

      <Route path="/physics/ohm's-law" element={<OhmsLawSimulator />} />
      <Route
        path="/physics/verification-of-hooke's-law"
        element={<HookesLawExperiment />}
      />
      <Route
        path="/physics/simple-pendulum"
        element={<SimplePendulumExperiment />}
      ></Route>
      <Route path="/physics/reflection" element={<Reflection />}></Route>
      <Route path="/physics/refraction" element={<Refraction />}></Route>

      <Route path="/math/triangle-similarity" element={<TriangleSimilarity />} />
      <Route path="/math/trigonometric-ratios" element={<TrigonometricRatios />} />
      <Route path="/math/volume-and-surface-area-of-spheres" element={<VolumeAndSurfaceAreaOfSpheres />} />
      <Route path="/math/graphing-linear-equations" element={<GraphingLinearEquations />} />
      <Route path="/math/probability-in-head-games" element={<ProbabilityInHeadGames />} />

      <Route
        path="/computerscience/linearsearch"
        element={<LinearSearchExperiment />}
      />
      <Route
        path="/computerscience/binarysearch"
        element={<BinarySearchExperiment />}
      />
      <Route
        path="/computerscience/bubblesort"
        element={<BubbleSortExperiment />}
      />
      {/* New Biology & Chemistry Simulators */}
      <Route path="/chemistry/photosynthesis-simulator" element={<PhotosynthesisSimulator />} />
      <Route path="/chemistry/cell-division-(mitosis)-simulator" element={<CellDivisionSimulator />} />
      <Route path="/chemistry/human-digestive-system" element={<DigestiveSystemSimulator />} />
      <Route path="/chemistry/combustion-reaction-simulator" element={<CombustionReaction />} />

      {/* New Physics Simulators */}
      <Route path="/physics/projectile-motion-simulator" element={<ProjectileMotion />} />
      <Route path="/physics/electromagnetic-induction" element={<ElectromagneticInduction />} />
    </Routes>
  );
}

export default VisionLabRoutes;
