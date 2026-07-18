import React, { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import emailjs from "emailjs-com";
import HelpPeriodicClassification from "./help_PeriodicClassification";
import ChatInterface from "./ChatAi";

function PeriodicClassificationExperiment() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("theory");
  const [feedback, setFeedback] = useState("");
  const [message, setMessage] = useState("");
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [score, setScore] = useState(null);

  const experiment = {
    title: "Periodic Classification of Elements",
    theory: (
      <>
        <h2 className="text-xl font-bold mt-4">Aim</h2>
        <p>
          To understand the organization of elements in the Modern Periodic Table and identify trends in properties such as atomic size, valency, and metallic character across periods and groups.
        </p>

        <h2 className="text-xl font-bold mt-4">Theory</h2>
        <p>
          The Modern Periodic Table, proposed by Henry Moseley, is based on the <strong>Modern Periodic Law</strong>, which states that the physical and chemical properties of elements are periodic functions of their atomic numbers.
        </p>
        <h3 className="text-lg font-bold mt-3">Structure of the Table</h3>
        <ul className="list-disc pl-5 mb-4">
            <li><strong>Groups (Vertical Columns):</strong> There are 18 groups. Elements in the same group have the same number of valence electrons and exhibit similar chemical properties.</li>
            <li><strong>Periods (Horizontal Rows):</strong> There are 7 periods. Elements in a period have the same number of electron shells.</li>
        </ul>
        <h3 className="text-lg font-bold mt-3">Periodic Trends</h3>
        <ul className="list-disc pl-5 mb-4">
            <li><strong>Atomic Size (Radius):</strong> Decreases across a period (left to right) due to increasing nuclear charge. Increases down a group because new electron shells are added.</li>
            <li><strong>Metallic Character:</strong> Decreases across a period (elements become non-metals). Increases down a group (elements become more metallic).</li>
            <li><strong>Valency:</strong> Across a period, valency first increases from 1 to 4, then decreases to 0. Down a group, valency remains the same.</li>
        </ul>
      </>
    ),
    procedure: [
      "Open the Simulation tab to interact with the simplified Periodic Table.",
      "Click on different elements to reveal their fundamental properties (Atomic Number, Symbol, Group, Period).",
      "Observe the color-coding that separates Metals, Non-metals, and Metalloids.",
      "Use the 'Show Trends' toggle to visualize how Atomic Size changes across periods and down groups.",
      "Compare elements in the same group (e.g., Alkali metals in Group 1) to see how their atomic size increases.",
      "Compare elements in the same period (e.g., Period 2) to see how metallic character decreases from left to right."
    ],
    video: "https://www.youtube.com/embed/bKKJkxqIg94",
    resources: [
      {
        title: "Modern Periodic Table - Chem LibreTexts",
        link: "https://chem.libretexts.org/",
      },
      {
        title: "Periodic Trends",
        link: "https://en.wikipedia.org/wiki/Periodic_trends",
      },
    ],
    feedback: "Please share your feedback on this experiment!",
    quiz: [
      {
        question: "What is the Modern Periodic Table based on?",
        options: ["Atomic Mass", "Atomic Number", "Number of Neutrons", "Density"],
        answer: "Atomic Number",
      },
      {
        question: "How does atomic size change as you move from left to right across a period?",
        options: ["It increases", "It decreases", "It remains the same", "It fluctuates randomly"],
        answer: "It decreases",
      },
      {
        question: "Elements in the same group have the same...",
        options: ["Atomic number", "Number of electron shells", "Number of valence electrons", "Atomic mass"],
        answer: "Number of valence electrons",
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
        {activeTab === "simulation" && (<div className="flex justify-center w-full"><HelpPeriodicClassification /></div>)}
        {activeTab === "queries" && <ChatInterface experiment="periodic classification of elements" />}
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

export default PeriodicClassificationExperiment;
