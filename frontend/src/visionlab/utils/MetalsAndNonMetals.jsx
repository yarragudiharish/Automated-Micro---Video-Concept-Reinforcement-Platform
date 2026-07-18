import React, { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import emailjs from "emailjs-com";
import HelpMetalsAndNonMetals from "./help_MetalsAndNonMetals";
import ChatInterface from "./ChatAi";

function MetalsAndNonMetalsExperiment() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("theory");
  const [feedback, setFeedback] = useState("");
  const [message, setMessage] = useState("");
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [score, setScore] = useState(null);

  const experiment = {
    title: "Metals and Non-Metals",
    theory: (
      <>
        <h2 className="text-xl font-bold mt-4">Aim</h2>
        <p>
          To explore the physical and chemical properties of metals and non-metals, and understand how to distinguish between them using basic laboratory tests.
        </p>

        <h2 className="text-xl font-bold mt-4">Theory</h2>
        <p>
          Elements in the periodic table are broadly classified into metals, non-metals, and metalloids based on their properties.
        </p>
        <h3 className="text-lg font-bold mt-3">Physical Properties</h3>
        <ul className="list-disc pl-5 mb-4">
            <li><strong>Metals:</strong> Generally solid, shiny (lustrous), malleable (can be beaten into sheets), ductile (can be drawn into wires), sonorous, and good conductors of heat and electricity. Examples: Iron, Copper, Gold.</li>
            <li><strong>Non-Metals:</strong> Can be solid, liquid, or gas. They are dull, brittle (break easily), non-sonorous, and poor conductors of heat and electricity. Examples: Carbon, Sulfur, Oxygen.</li>
        </ul>
        <h3 className="text-lg font-bold mt-3">Chemical Properties</h3>
        <ul className="list-disc pl-5 mb-4">
            <li><strong>Reaction with Oxygen:</strong> Metals form basic oxides (e.g., MgO). Non-metals form acidic oxides (e.g., SO₂).</li>
            <li><strong>Reaction with Acids:</strong> Most metals react with dilute acids to produce hydrogen gas. Non-metals generally do not react with dilute acids.</li>
            <li><strong>Conductivity:</strong> Metals conduct electricity because of free electrons. Non-metals (except graphite) do not.</li>
        </ul>
      </>
    ),
    procedure: [
      "Open the simulation tab.",
      "Select an element (Metal or Non-Metal) from the control panel.",
      "Choose a physical or chemical test to perform on the element.",
      "Observe the result of the test.",
      "For example, select 'Conductivity Test' and see if the bulb lights up.",
      "Try the 'Hammer Test' (Malleability) to see if it flattens or shatters.",
      "Record your observations to deduce if the element is a metal or non-metal."
    ],
    video: "https://www.youtube.com/embed/V67eJZ5YFsQ",
    resources: [
      {
        title: "Metals and Non-metals Properties",
        link: "https://chem.libretexts.org/",
      },
      {
        title: "Periodic Table Elements Classification",
        link: "https://en.wikipedia.org/wiki/Metal",
      },
    ],
    feedback: "Please share your feedback on this experiment!",
    quiz: [
      {
        question: "Which of the following is a characteristic physical property of metals?",
        options: ["Brittle", "Poor conductor of heat", "Malleable", "Dull appearance"],
        answer: "Malleable",
      },
      {
        question: "What happens when a non-metal like Sulfur reacts with Oxygen?",
        options: ["It forms a basic oxide", "It forms an acidic oxide", "It forms a neutral oxide", "No reaction occurs"],
        answer: "It forms an acidic oxide",
      },
      {
        question: "Which non-metal is an exception and can conduct electricity?",
        options: ["Diamond", "Sulfur", "Graphite", "Phosphorus"],
        answer: "Graphite",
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
        {activeTab === "simulation" && (<div className="flex justify-center w-full"><HelpMetalsAndNonMetals /></div>)}
        {activeTab === "queries" && <ChatInterface experiment="metals and non metals" />}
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

export default MetalsAndNonMetalsExperiment;
