import React, { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import emailjs from "emailjs-com";
import HelpDensityDetermination from "./help_DensityDetermination";
import ChatInterface from "./ChatAi";

function DensityDetermination() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("theory");
  const [feedback, setFeedback] = useState("");
  const [message, setMessage] = useState("");
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [score, setScore] = useState(null);

  const experiment = {
    title: "Density Determination",
    theory: (
      <>
        <h2 className="text-xl font-bold mt-4">Aim</h2>
        <p>
          To calculate the density of regular and irregular solid objects using mass measurement and volume displacement (Archimedes' principle).
        </p>

        <h2 className="text-xl font-bold mt-4">Theory</h2>
        <p>
          <strong>Density</strong> is defined as mass per unit volume. It is an intrinsic property of a material — it does not depend on the size of the sample.
        </p>
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 my-3 text-center">
          <p className="text-2xl font-mono font-bold text-blue-800">ρ = m / V</p>
          <p className="text-sm text-gray-600 mt-2">
            <strong>ρ (rho)</strong> = Density (kg/m³ or g/cm³) &nbsp;|&nbsp;
            <strong>m</strong> = Mass (kg or g) &nbsp;|&nbsp;
            <strong>V</strong> = Volume (m³ or cm³)
          </p>
        </div>

        <h3 className="text-lg font-bold mt-3">Finding Volume</h3>
        <ul className="list-disc pl-5 mb-4">
          <li><strong>Regular solids</strong> (cube, cylinder, sphere): Calculate volume using geometric formulas (e.g., V = l × b × h for a cuboid).</li>
          <li><strong>Irregular solids</strong>: Use the <strong>water displacement method</strong> (Archimedes' principle). Submerge the object in water in a measuring cylinder. The volume of water displaced equals the volume of the object.</li>
        </ul>

        <h3 className="text-lg font-bold mt-3">Archimedes' Principle</h3>
        <p>
          When a body is fully or partially submerged in a fluid, it displaces a volume of fluid equal to the volume of the submerged part. The rise in water level in the measuring cylinder directly gives the object's volume.
        </p>
        <p className="font-mono bg-gray-100 p-2 mt-2 mb-4 inline-block rounded border border-gray-300">
          V_object = V_final − V_initial (in measuring cylinder)
        </p>
      </>
    ),
    procedure: [
      "Open the Simulation tab to access the virtual balance and measuring cylinder.",
      "Select a solid object from the available list (cube, iron ball, wood block, etc.).",
      "Place the object on the virtual balance to measure its mass (m).",
      "For regular objects: use the dimension sliders to compute the volume geometrically.",
      "For irregular objects: note the initial water level in the measuring cylinder.",
      "Click 'Submerge Object' to drop it into the water and record the new water level.",
      "Calculate volume: V = V_final − V_initial.",
      "Calculate density: ρ = m / V.",
      "Compare your result with the known density of the material."
    ],
    video: "https://www.youtube.com/embed/2-mqT8cWMic",
    resources: [
      { title: "Density & Archimedes Principle - Khan Academy", link: "https://www.khanacademy.org/science/physics/fluids" },
      { title: "Density - Wikipedia", link: "https://en.wikipedia.org/wiki/Density" },
    ],
    feedback: "Please share your feedback on this experiment!",
    quiz: [
      {
        question: "What is the formula for density?",
        options: ["ρ = V × m", "ρ = m / V", "ρ = m + V", "ρ = V / m"],
        answer: "ρ = m / V",
      },
      {
        question: "A block has mass 200g and volume 50 cm³. What is its density?",
        options: ["4 g/cm³", "2.5 g/cm³", "10 g/cm³", "0.25 g/cm³"],
        answer: "4 g/cm³",
      },
      {
        question: "To find the volume of an irregular solid, which method is used?",
        options: ["Geometric formula", "Weighing on a scale", "Water displacement method", "Using a thermometer"],
        answer: "Water displacement method",
      },
      {
        question: "An object floats on water. Its density compared to water (1 g/cm³) is:",
        options: ["Greater than 1 g/cm³", "Equal to 1 g/cm³", "Less than 1 g/cm³", "Zero"],
        answer: "Less than 1 g/cm³",
      }
    ],
  };

  const handleOptionChange = (questionIndex, option) => {
    setSelectedAnswers({ ...selectedAnswers, [questionIndex]: option });
  };

  const handleSubmitQuiz = () => {
    let correctAnswers = 0;
    experiment.quiz.forEach((q, index) => {
      if (selectedAnswers[index] === q.answer) correctAnswers++;
    });
    setScore(correctAnswers);
  };

  const sendFeedback = (e) => {
    e.preventDefault();
    if (!feedback.trim()) { setMessage("Please enter your feedback before submitting."); return; }
    emailjs
      .send("service_0updalp", "template_gga1aol", { user_name: "Student", user_email: "student@example.com", from_name: "Vision Lab", message: feedback }, "eQ_JCPczgpDZ1uk7d")
      .then(() => { setMessage("Thank you for your feedback!"); setFeedback(""); })
      .catch(() => setMessage("Error sending feedback. Please try again."));
  };

  return (
    <div className="page-container bg-slate-50 min-h-screen w-full"><div className="main-content">
      <button onClick={() => navigate("/physics")} className="flex items-center gap-2 text-blue-600 hover:text-blue-800 mb-6">
        <ArrowLeft className="w-4 h-4" /> Back to Physics
      </button>
      <h1 className="text-3xl font-bold text-blue-600 mb-4">{experiment.title}</h1>
      <div className="flex flex-wrap gap-2 mb-6 border-b pb-2">
        {["theory", "procedure", "simulation", "queries", "video", "resources", "quiz", "feedback"].map((tab) => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-md ${activeTab === tab ? "bg-blue-300 font-bold" : "bg-gray-200"}`}>
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>
      <div className="bg-white p-6 rounded-lg shadow-md">
        {activeTab === "theory" && <div className="text-gray-700">{experiment.theory}</div>}
        {activeTab === "procedure" && (
          <div>
            <h2 className="text-2xl font-semibold text-blue-600 mb-4">Experimental Procedure</h2>
            <div className="bg-blue-50 p-5 rounded-lg">
              <ol className="list-none pl-0">
                {experiment.procedure.map((step, index) => (
                  <li key={index} className="mb-4 flex items-start">
                    <div className="flex-shrink-0 w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center mr-3 mt-1">{index + 1}</div>
                    <div className="bg-white p-3 rounded-md shadow-sm flex-grow"><p className="text-gray-700">{step}</p></div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        )}
        {activeTab === "simulation" && (<div className="flex justify-center w-full"><HelpDensityDetermination /></div>)}
        {activeTab === "queries" && <ChatInterface experiment="density determination" />}
        {activeTab === "video" && (
          <iframe width="100%" height="500" src={experiment.video} title="Experiment Video" className="rounded-md mx-auto block" allowFullScreen></iframe>
        )}
        {activeTab === "resources" && (
          <ul className="list-disc pl-5">
            {experiment.resources.map((res, i) => (
              <li key={i} className="mb-2">
                <a href={res.link} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">{res.title}</a>
              </li>
            ))}
          </ul>
        )}
        {activeTab === "quiz" && (
          <div>
            {experiment.quiz.map((q, i) => (
              <div key={i} className="mb-6">
                <p className="font-semibold mb-2">{i + 1}. {q.question}</p>
                {q.options.map((option, j) => (
                  <div key={j} className="flex items-center mb-2">
                    <input type="radio" name={`question-${i}`} checked={selectedAnswers[i] === option} onChange={() => handleOptionChange(i, option)} className="mr-2" />
                    <label className="cursor-pointer text-gray-700">{option}</label>
                  </div>
                ))}
              </div>
            ))}
            <button onClick={handleSubmitQuiz} className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">Submit Quiz</button>
            {score !== null && <p className="mt-4 text-lg font-bold text-green-600">Your Score: {score} / {experiment.quiz.length}</p>}
          </div>
        )}
        {activeTab === "feedback" && (
          <div>
            <p className="text-gray-700 mb-4">{experiment.feedback}</p>
            <textarea className="w-full border p-3 rounded-md" rows="4" placeholder="Write your feedback here..." value={feedback} onChange={(e) => setFeedback(e.target.value)}></textarea>
            <button onClick={sendFeedback} className="mt-3 px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">Submit</button>
            {message && <p className="mt-4 text-green-600">{message}</p>}
          </div>
        )}
      </div>
    </div></div>
  );
}

export default DensityDetermination;
