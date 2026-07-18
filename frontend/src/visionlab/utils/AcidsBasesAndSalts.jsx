import React, { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import emailjs from "emailjs-com";
import HelpAcidsBasesAndSalts from "./help_AcidsBasesAndSalts";
import ChatInterface from "./ChatAi";

function AcidsBasesAndSaltsExperiment() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("theory");
  const [feedback, setFeedback] = useState("");
  const [message, setMessage] = useState("");
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [score, setScore] = useState(null);

  const experiment = {
    title: "Acids, Bases, and Salts",
    theory: (
      <>
        <h2 className="text-xl font-bold mt-4">Aim</h2>
        <p>
          To understand the process of neutralization, where an acid reacts with a base to form salt and water, and to observe the energy changes during the reaction.
        </p>

        <h2 className="text-xl font-bold mt-4">Theory</h2>
        <p>
          <strong>Acids</strong> are substances that furnish hydrogen ions (H⁺) in an aqueous solution. 
          <strong>Bases</strong> furnish hydroxide ions (OH⁻) in an aqueous solution.
        </p>
        <h3 className="text-lg font-bold mt-3">Neutralization Reaction</h3>
        <p>
          When an acid and a base are mixed in the right proportions, they completely destroy each other's properties to form new substances. 
          The reaction between an acid and a base is known as a <strong>neutralization reaction</strong>.
        </p>
        <p className="font-mono bg-gray-100 p-3 mt-2 mb-2 inline-block rounded border border-gray-300">
          Acid + Base → Salt + Water + Heat
        </p>
        <p>
          For example, when Hydrochloric acid (HCl) reacts with Sodium Hydroxide (NaOH), they form Sodium Chloride (NaCl) which is common salt, and Water (H₂O).
        </p>
        <p className="font-mono bg-gray-100 p-3 mt-2 mb-4 inline-block rounded border border-gray-300">
          HCl (aq) + NaOH (aq) → NaCl (aq) + H₂O (l)
        </p>
        <p>
          <strong>Salts</strong> can be neutral, acidic, or basic depending on the strengths of the acid and base used to form them. Neutralization reactions are generally exothermic, meaning they release heat.
        </p>
      </>
    ),
    procedure: [
      "Open the Simulation tab to access the virtual titration flask.",
      "You will start with a known volume of Hydrochloric Acid (HCl) in a beaker.",
      "Add a few drops of Phenolphthalein indicator. It will remain colorless since the solution is acidic.",
      "Slowly add Sodium Hydroxide (NaOH) drop by drop into the beaker.",
      "Observe the color changes. As NaOH neutralizes the HCl, salt (NaCl) and water are formed.",
      "When the acid is completely neutralized, the next drop of base will turn the indicator a permanent light pink.",
      "Monitor the thermometer. The temperature will rise because neutralization is an exothermic process."
    ],
    videos: [
      "https://www.youtube.com/embed/MSxzl6ZUbUw",
      "https://www.youtube.com/embed/zv1-ZuLSskQ"
    ],
    resources: [
      {
        title: "Acids, Bases, and Salts - NCERT",
        link: "https://ncert.nic.in/",
      },
      {
        title: "Neutralization Reaction",
        link: "https://en.wikipedia.org/wiki/Neutralization_(chemistry)",
      },
    ],
    feedback: "Please share your feedback on this experiment!",
    quiz: [
      {
        question: "What are the standard products of a neutralization reaction?",
        options: ["Acid and Water", "Base and Salt", "Salt and Water", "Salt and Hydrogen gas"],
        answer: "Salt and Water",
      },
      {
        question: "Neutralization reactions typically release heat. What is this type of reaction called?",
        options: ["Endothermic", "Exothermic", "Isothermic", "Athermic"],
        answer: "Exothermic",
      },
      {
        question: "What salt is formed when Hydrochloric Acid reacts with Sodium Hydroxide?",
        options: ["Calcium Carbonate", "Sodium Chloride", "Sodium Sulfate", "Potassium Nitrate"],
        answer: "Sodium Chloride",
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
        {activeTab === "simulation" && (<div className="flex justify-center w-full"><HelpAcidsBasesAndSalts /></div>)}
        {activeTab === "queries" && <ChatInterface experiment="acids bases and salts" />}
        {activeTab === "video" && (
          <div className="space-y-6">
            {experiment.videos.map((vid, idx) => (
              <iframe
                key={idx}
                width="100%"
                height="500"
                src={vid}
                title={`Experiment Video ${idx + 1}`}
                className="rounded-md border-4 border-gray-200 shadow-sm"
                allowFullScreen
              ></iframe>
            ))}
          </div>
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

export default AcidsBasesAndSaltsExperiment;
