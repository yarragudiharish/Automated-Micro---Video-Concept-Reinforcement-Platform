import React from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Beaker } from "lucide-react";

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 text-center px-4">
      <Beaker className="w-24 h-24 text-blue-500 mb-6" />
      <h1 className="text-4xl font-bold text-gray-800 mb-4">Experiment Coming Soon!</h1>
      <p className="text-lg text-gray-600 mb-8 max-w-md">
        We are still working on adding this experiment to the Vision Lab. Check back later for updates!
      </p>
      <button 
        onClick={() => navigate("/home")}
        className="flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition"
      >
        <ArrowLeft className="w-5 h-5" />
        Return to Home
      </button>
    </div>
  );
};

export default NotFound;
