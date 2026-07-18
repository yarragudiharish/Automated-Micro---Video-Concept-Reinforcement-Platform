import React, { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import emailjs from "emailjs-com";
import HelpSeparationOfMixtures from "./help_SeparationOfMixtures";
import ChatInterface from "./ChatAi";

function SeparationOfMixturesExperiment() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("theory");
  const [feedback, setFeedback] = useState("");
  const [message, setMessage] = useState("");
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [score, setScore] = useState(null);

  const experiment = {
    title: "Separation of Mixtures",
    theory: (
      <>
        <h2 className="text-xl font-bold mt-4">Aim</h2>
        <p>
          To understand and demonstrate various techniques used for separating mixtures into their constituent components based on their physical properties.
        </p>

        <h2 className="text-xl font-bold mt-4">Theory</h2>
        <p>
          A mixture consists of two or more substances physically combined but not chemically bonded. Components of a mixture retain their individual properties and can be separated using physical methods. Common separation techniques include:
        </p>
        <ul className="list-disc pl-5 mb-4">
            <li><strong>Filtration:</strong> Used to separate insoluble solids from liquids (e.g., sand and water).</li>
            <li><strong>Evaporation/Boiling:</strong> Used to separate a soluble solid from a liquid (e.g., salt from water).</li>
            <li><strong>Magnetic Separation:</strong> Used when one component has magnetic properties (e.g., iron filings and sulfur).</li>
            <li><strong>Decantation:</strong> Pouring off a liquid to leave a heavier solid behind (e.g., water from settled mud).</li>
            <li><strong>Distillation:</strong> Separating liquids with different boiling points.</li>
        </ul>
        <p>
          The choice of separation technique depends entirely on the physical properties of the components in the mixture, such as solubility, boiling point, density, or magnetic properties.
        </p>
      </>
    ),
    procedure: [
      "Select a mixture from the available options in the simulation.",
      "Review the components of the mixture.",
      "Choose an appropriate separation technique based on the physical properties of the components.",
      "Apply the technique and observe the results.",
      "If the mixture is fully separated, note the physical principle used.",
      "If the technique fails, analyze why and select a different method."
    ],
    video: "https://www.youtube.com/embed/wuJ1xyqo2Hk",
    resources: [
      {
        title: "Separation Techniques - Chem LibreTexts",
        link: "https://chem.libretexts.org/",
      },
      {
        title: "Methods of Separating Mixtures",
        link: "https://en.wikipedia.org/wiki/Separation_process",
      },
    ],
    feedback: "Please share your feedback on this experiment!",
    quiz: [
      {
        question: "Which technique is best for separating iron filings from sand?",
        options: ["Filtration", "Evaporation", "Magnetic Separation", "Distillation"],
        answer: "Magnetic Separation",
      },
      {
        question: "How would you separate salt dissolved in water?",
        options: ["Filtration", "Decantation", "Evaporation", "Magnetic Separation"],
        answer: "Evaporation",
      },
      {
        question: "Filtration is primarily used to separate:",
        options: ["Two liquids", "An insoluble solid from a liquid", "A soluble solid from a liquid", "Two gases"],
        answer: "An insoluble solid from a liquid",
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
        {activeTab === "simulation" && (<div className="flex justify-center w-full"><HelpSeparationOfMixtures /></div>)}
        {activeTab === "queries" && <ChatInterface experiment="separation of mixtures" />}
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

export default SeparationOfMixturesExperiment;
