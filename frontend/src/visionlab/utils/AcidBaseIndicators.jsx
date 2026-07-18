import React, { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import emailjs from "emailjs-com";
import HelpAcidBaseIndicators from "./help_AcidBaseIndicators";
import ChatInterface from "./ChatAi";

function AcidBaseIndicatorsExperiment() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("theory");
  const [feedback, setFeedback] = useState("");
  const [message, setMessage] = useState("");
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [score, setScore] = useState(null);

  const experiment = {
    title: "Acid-Base Indicators",
    theory: (
      <>
        <h2 className="text-xl font-bold mt-4">Aim</h2>
        <p>
          To study the properties of acids and bases using various chemical and natural indicators and observe their color changes.
        </p>

        <h2 className="text-xl font-bold mt-4">Theory</h2>
        <p>
          Acids are substances that taste sour and turn blue litmus red. Bases are substances that taste bitter, feel soapy, and turn red litmus blue. 
          An <strong>indicator</strong> is a special chemical that changes its color in the presence of an acid or a base, allowing us to test the nature of a substance safely without tasting it.
        </p>
        <ul className="list-disc pl-5 mb-4 mt-2">
            <li><strong>Litmus:</strong> Extracted from lichens. Blue litmus turns red in acidic solutions. Red litmus turns blue in basic solutions.</li>
            <li><strong>Phenolphthalein:</strong> A synthetic indicator. It is colorless in acidic solutions and turns deep pink in basic solutions.</li>
            <li><strong>Methyl Orange:</strong> A synthetic indicator that turns red in acidic solutions and yellow in basic solutions.</li>
            <li><strong>Turmeric:</strong> A natural indicator. It remains yellow in acidic/neutral solutions but turns deep red in basic solutions.</li>
        </ul>
        <p>
          The pH scale measures how acidic or basic a substance is. It ranges from 0 to 14. A pH of 7 is neutral. pH &lt; 7 is acidic, and pH &gt; 7 is basic.
        </p>
      </>
    ),
    procedure: [
      "Open the simulation tab to access the virtual laboratory.",
      "Select an indicator from the available options (e.g., Litmus, Phenolphthalein).",
      "Select a test solution (e.g., Hydrochloric Acid, Sodium Hydroxide).",
      "Add a few drops of the indicator to the solution.",
      "Observe the color change.",
      "Record whether the solution is Acidic or Basic based on the color change.",
      "Repeat the process for all indicators and all solutions to fully understand their behaviors."
    ],
    video: "https://www.youtube.com/embed/xYQlvTblgCY",
    resources: [
      {
        title: "Acid-Base Indicators - Chem LibreTexts",
        link: "https://chem.libretexts.org/",
      },
      {
        title: "pH Scale and Indicators",
        link: "https://en.wikipedia.org/wiki/PH_indicator",
      },
    ],
    feedback: "Please share your feedback on this experiment!",
    quiz: [
      {
        question: "What color does Phenolphthalein turn in a basic solution?",
        options: ["Colorless", "Pink/Magenta", "Blue", "Red"],
        answer: "Pink/Magenta",
      },
      {
        question: "Blue litmus paper turns red when dipped in which of the following?",
        options: ["Sodium Hydroxide (Base)", "Distilled Water (Neutral)", "Hydrochloric Acid (Acid)", "Ammonia (Base)"],
        answer: "Hydrochloric Acid (Acid)",
      },
      {
        question: "Which of the following is a natural indicator?",
        options: ["Phenolphthalein", "Turmeric", "Methyl Orange", "Universal Indicator"],
        answer: "Turmeric",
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
        {activeTab === "simulation" && (<div className="flex justify-center w-full"><HelpAcidBaseIndicators /></div>)}
        {activeTab === "queries" && <ChatInterface experiment="acid base indicators" />}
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

export default AcidBaseIndicatorsExperiment;
