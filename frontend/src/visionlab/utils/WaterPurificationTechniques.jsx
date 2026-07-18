import React, { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import emailjs from "emailjs-com";
import HelpWaterPurification from "./help_WaterPurification";
import ChatInterface from "./ChatAi";

function WaterPurificationExperiment() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("theory");
  const [feedback, setFeedback] = useState("");
  const [message, setMessage] = useState("");
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [score, setScore] = useState(null);

  const experiment = {
    title: "Water Purification Techniques",
    theory: (
      <>
        <h2 className="text-xl font-bold mt-4">Aim</h2>
        <p>
          To explore the different stages of water purification and understand how various techniques work together to make water safe for consumption.
        </p>

        <h2 className="text-xl font-bold mt-4">Theory</h2>
        <p>
          Water purification is the process of removing undesirable chemicals, biological contaminants, suspended solids, and gases from water. The goal is to produce water fit for specific purposes, mostly human consumption (drinking water). 
          The purification of water generally involves several sequential steps:
        </p>
        <ul className="list-disc pl-5 mb-4">
            <li><strong>Sedimentation:</strong> Allowing large, heavy suspended particles to settle at the bottom of a container over time due to gravity.</li>
            <li><strong>Coagulation/Flocculation:</strong> Adding chemicals (like alum) to water to cause tiny, non-settling particles to clump together into larger, heavier masses called 'floc', which then settle.</li>
            <li><strong>Filtration:</strong> Passing the water through layers of sand, gravel, and charcoal to remove smaller suspended particles and some dissolved organic compounds.</li>
            <li><strong>Chlorination/Disinfection:</strong> Adding chlorine or exposing the water to UV light to kill remaining pathogenic microorganisms (bacteria, viruses).</li>
        </ul>
        <p>
          Each step is crucial. Skipping a step can leave the water cloudy, toxic, or biologically hazardous.
        </p>
      </>
    ),
    procedure: [
      "Navigate to the simulation tab.",
      "Observe the initial state of the raw, contaminated water.",
      "Apply the purification steps in the correct, logical order: Coagulation -> Sedimentation -> Filtration -> Chlorination.",
      "Observe the changes in the water's appearance and purity level after each step.",
      "Note what happens if you apply the steps out of order.",
      "Attempt to reach 100% purity."
    ],
    video: "https://www.youtube.com/embed/hyC6JUrP7wk",
    resources: [
      {
        title: "Water Treatment - EPA",
        link: "https://www.epa.gov/publicwatersystems",
      },
      {
        title: "How Water Purification Works",
        link: "https://en.wikipedia.org/wiki/Water_purification",
      },
    ],
    feedback: "Please share your feedback on this experiment!",
    quiz: [
      {
        question: "Which process involves adding alum to water to make tiny particles clump together?",
        options: ["Sedimentation", "Coagulation", "Filtration", "Chlorination"],
        answer: "Coagulation",
      },
      {
        question: "What is the primary purpose of Chlorination?",
        options: ["To remove large stones", "To make water taste sweet", "To kill bacteria and microbes", "To remove salt"],
        answer: "To kill bacteria and microbes",
      },
      {
        question: "In a standard filtration bed, what material is often used to remove dissolved organic compounds and odors?",
        options: ["Gravel", "Fine Sand", "Large Rocks", "Activated Charcoal"],
        answer: "Activated Charcoal",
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
    if (!feedback.trim()) {
      setMessage("Please enter your feedback before submitting.");
      return;
    }

    const templateParams = {
      user_name: "Student",
      user_email: "student@example.com",
      from_name: "Vision Lab Experiment",
      message: feedback,
    };

    emailjs
      .send("service_0updalp", "template_gga1aol", templateParams, "eQ_JCPczgpDZ1uk7d")
      .then(() => {
        setMessage("Thank you for your feedback!");
        setFeedback("");
      })
      .catch(() => setMessage("Error sending feedback. Please try again."));
  };

  return (
    <div className="page-container bg-slate-50 min-h-screen w-full"><div className="main-content">
      <button
        onClick={() => navigate("/chemistry")}
        className="flex items-center gap-2 text-blue-600 hover:text-blue-800 mb-6"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Chemistry
      </button>
      <h1 className="text-3xl md:text-4xl font-extrabold text-slate-800 mb-6 text-center">
        {experiment.title}
      </h1>
      <div className="flex flex-wrap gap-2 mb-6 border-b pb-2">
        {[
          "theory",
          "procedure",
          "simulation",
          "queries",
          "video",
          "resources",
          "quiz",
          "feedback",
        ].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-md ${
              activeTab === tab ? "bg-orange-300 font-bold" : "bg-gray-200"
            }`}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>
      <div className="bg-white p-6 rounded-lg shadow-md">
        {activeTab === "theory" && (
          <div className="text-gray-700">{experiment.theory}</div>
        )}
        {activeTab === "procedure" && (
          <div className="procedure-section">
            <h2 className="text-2xl font-semibold text-orange-600 mb-4">
              Experimental Procedure
            </h2>
            <div className="bg-blue-50 p-5 rounded-lg">
              <ol className="list-none pl-0">
                {experiment.procedure.map((step, index) => (
                  <li key={index} className="mb-4 flex items-start">
                    <div className="flex-shrink-0 w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center mr-3 mt-1">
                      {index + 1}
                    </div>
                    <div className="bg-white p-3 rounded-md shadow-sm flex-grow">
                      <p className="text-gray-700">{step}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        )}
        {activeTab === "simulation" && (<div className="flex justify-center w-full"><HelpWaterPurification /></div>)}
        {activeTab === "queries" && <ChatInterface experiment="water purification" />}
        {activeTab === "video" && (
          <iframe
            width="100%"
            height="500"
            src={experiment.video}
            title="Experiment Video"
            className="rounded-md mx-auto block"
            allowFullScreen
          ></iframe>
        )}
        {activeTab === "resources" && (
          <ul className="list-disc pl-5">
            {experiment.resources.map((res, i) => (
              <li key={i} className="mb-2">
                <a href={res.link} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                  {res.title}
                </a>
              </li>
            ))}
          </ul>
        )}
        {activeTab === "quiz" && (
          <div>
            {experiment.quiz.map((q, i) => (
              <div key={i} className="mb-6">
                <p className="font-semibold mb-2">
                  {i + 1}. {q.question}
                </p>
                {q.options.map((option, j) => (
                  <div key={j} className="flex items-center mb-2">
                    <input
                      type="radio"
                      name={`question-${i}`}
                      checked={selectedAnswers[i] === option}
                      onChange={() => handleOptionChange(i, option)}
                      className="mr-2"
                    />
                    <label className="cursor-pointer text-gray-700">{option}</label>
                  </div>
                ))}
              </div>
            ))}
            <button onClick={handleSubmitQuiz} className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
              Submit Quiz
            </button>
            {score !== null && (
              <p className="mt-4 text-lg font-bold text-green-600">
                Your Score: {score} / {experiment.quiz.length}
              </p>
            )}
          </div>
        )}
        {activeTab === "feedback" && (
          <div>
            <p className="text-gray-700 mb-4">{experiment.feedback}</p>
            <textarea
              className="w-full border p-3 rounded-md"
              rows="4"
              placeholder="Write your feedback here..."
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
            ></textarea>
            <button onClick={sendFeedback} className="mt-3 px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
              Submit
            </button>
            {message && <p className="mt-4 text-green-600">{message}</p>}
          </div>
        )}
      </div>
    </div></div>
  );
}

export default WaterPurificationExperiment;
