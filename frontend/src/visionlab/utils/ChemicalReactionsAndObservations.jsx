import React, { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import emailjs from "emailjs-com";
import HelpChemicalReactions from "./help_ChemicalReactions";
import ChatInterface from "./ChatAi";

function ChemicalReactionsExperiment() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("theory");
  const [feedback, setFeedback] = useState("");
  const [message, setMessage] = useState("");
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [score, setScore] = useState(null);

  const experiment = {
    title: "Chemical Reactions and Observations",
    theory: (
      <>
        <h2 className="text-xl font-bold mt-4">Aim</h2>
        <p>
          To observe and classify different types of chemical reactions, including combination, decomposition, displacement, and double displacement reactions.
        </p>

        <h2 className="text-xl font-bold mt-4">Theory</h2>
        <p>
          A chemical reaction involves the transformation of one or more substances into new substances. 
          The starting materials are called reactants, and the newly formed substances are products. 
          There are several fundamental types of chemical reactions:
        </p>
        <ul className="list-disc pl-5">
            <li><strong>Combination Reaction:</strong> Two or more substances combine to form a single product. (A + B → AB)</li>
            <li><strong>Decomposition Reaction:</strong> A single compound breaks down into two or more simpler substances. (AB → A + B)</li>
            <li><strong>Displacement Reaction:</strong> A more reactive element displaces a less reactive element from its compound. (A + BC → AC + B)</li>
            <li><strong>Double Displacement Reaction:</strong> Exchange of ions between two compounds to form two new compounds. (AB + CD → AD + CB)</li>
        </ul>

        <h2 className="text-xl font-bold mt-4">Observations</h2>
        <p>
          Chemical reactions are often accompanied by observable changes such as:
          <br/>- Evolution of a gas
          <br/>- Change in color
          <br/>- Formation of a precipitate
          <br/>- Change in temperature
        </p>
      </>
    ),
    procedure: [
      "Select the type of reaction you want to perform in the simulation.",
      "Add the specified reactants into the virtual beaker or test tube.",
      "Observe any color changes, gas evolution (bubbles), or precipitate formation.",
      "Record your observations in your lab notebook.",
      "Identify the type of chemical reaction based on your observations.",
      "Repeat the process for different sets of reactants to observe various reaction types."
    ],
    video: "https://www.youtube.com/embed/gQ-X9wV8TXQ",
    resources: [
      {
        title: "Chemical Reactions - Khan Academy",
        link: "https://www.khanacademy.org/science/chemistry/chemical-reactions-stoichiome",
      },
      {
        title: "Types of Chemical Reactions",
        link: "https://en.wikipedia.org/wiki/Chemical_reaction",
      },
    ],
    feedback: "Please share your feedback on this experiment!",
    quiz: [
      {
        question: "What type of reaction is represented by A + B → AB?",
        options: ["Decomposition", "Displacement", "Combination", "Double Displacement"],
        answer: "Combination",
      },
      {
        question: "Which of the following is a common observation indicating a chemical reaction?",
        options: ["Change in shape", "Melting", "Evolution of gas", "Dissolving in water"],
        answer: "Evolution of gas",
      },
      {
        question: "What happens in a displacement reaction?",
        options: [
          "Two elements swap places",
          "A more reactive element replaces a less reactive one",
          "A compound breaks into two",
          "Two compounds combine into one"
        ],
        answer: "A more reactive element replaces a less reactive one",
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
      user_name: "Administrator",
      user_email: "admin@example.com",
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
        {activeTab === "simulation" && (<div className="flex justify-center w-full"><HelpChemicalReactions /></div>)}
        {activeTab === "queries" && <ChatInterface experiment="chemical reactions" />}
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

export default ChemicalReactionsExperiment;
