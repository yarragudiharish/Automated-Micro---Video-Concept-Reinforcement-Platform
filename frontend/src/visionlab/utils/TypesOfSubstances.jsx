import React, { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import emailjs from "emailjs-com";
import HelpTypesOfSubstances from "./help_TypesOfSubstances";
import ChatInterface from "./ChatAi";

function TypesOfSubstancesExperiment() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("theory");
  const [feedback, setFeedback] = useState("");
  const [message, setMessage] = useState("");
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [score, setScore] = useState(null);

  const experiment = {
    title: "Types of Substances",
    theory: (
      <>
        <h2 className="text-xl font-bold mt-4">Aim</h2>
        <p>
          To classify matter into elements, compounds, and mixtures based on their physical and chemical properties and visual composition.
        </p>

        <h2 className="text-xl font-bold mt-4">Theory</h2>
        <p>
          Matter can be broadly classified into pure substances and mixtures based on its chemical composition.
        </p>
        
        <h3 className="text-lg font-bold mt-3">Pure Substances</h3>
        <p>Pure substances have a fixed chemical composition and characteristic properties. They cannot be separated by physical methods.</p>
        <ul className="list-disc pl-5 mb-4">
            <li><strong>Elements:</strong> The simplest form of pure matter. They cannot be broken down into simpler substances by chemical reactions. Examples: Oxygen (O₂), Iron (Fe), Gold (Au).</li>
            <li><strong>Compounds:</strong> Formed when two or more elements chemically combine in a fixed ratio. The properties of a compound are entirely different from its constituent elements. Examples: Water (H₂O), Carbon Dioxide (CO₂), Sodium Chloride (NaCl).</li>
        </ul>

        <h3 className="text-lg font-bold mt-3">Mixtures</h3>
        <p>Mixtures contain two or more pure substances mixed together in any proportion. The components retain their original properties and can usually be separated by physical means.</p>
        <ul className="list-disc pl-5 mb-4">
            <li><strong>Homogeneous Mixtures:</strong> Have a uniform composition throughout. Examples: Saltwater, Air, Alloys (like brass).</li>
            <li><strong>Heterogeneous Mixtures:</strong> Have a non-uniform composition where different parts can be seen. Examples: Sand and water, trail mix, oil and water.</li>
        </ul>
      </>
    ),
    procedure: [
      "Navigate to the Simulation tab to access the Classification Sandbox.",
      "You will see various macroscopic materials and their molecular views.",
      "Select an unknown substance from the inventory.",
      "Examine its properties and molecular structure closely.",
      "Drag or classify the substance into the correct category: Element, Compound, or Mixture.",
      "If it's a Mixture, determine whether it is Homogeneous or Heterogeneous.",
      "The system will verify your classification immediately."
    ],
    video: "https://www.youtube.com/embed/TR2iR3CZLcw",
    resources: [
      {
        title: "Classification of Matter - Chem LibreTexts",
        link: "https://chem.libretexts.org/",
      },
      {
        title: "Elements, Compounds & Mixtures",
        link: "https://en.wikipedia.org/wiki/Chemical_substance",
      },
    ],
    feedback: "Please share your feedback on this experiment!",
    quiz: [
      {
        question: "Which of the following is an example of an element?",
        options: ["Water", "Air", "Oxygen gas", "Salt"],
        answer: "Oxygen gas",
      },
      {
        question: "How is a compound different from a mixture?",
        options: ["Compounds can be separated by physical means.", "Compounds have a fixed chemical composition.", "Mixtures always have a fixed ratio.", "Compounds are always liquids."],
        answer: "Compounds have a fixed chemical composition.",
      },
      {
        question: "Salt dissolved completely in water is an example of a:",
        options: ["Heterogeneous mixture", "Homogeneous mixture", "Compound", "Element"],
        answer: "Homogeneous mixture",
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
        {activeTab === "simulation" && (<div className="flex justify-center w-full"><HelpTypesOfSubstances /></div>)}
        {activeTab === "queries" && <ChatInterface experiment="types of substances" />}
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

export default TypesOfSubstancesExperiment;
