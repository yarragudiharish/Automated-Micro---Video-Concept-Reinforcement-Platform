import React, { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import emailjs from "emailjs-com";
import HelpChemicalEquations from "./help_ChemicalEquations";
import ChatInterface from "./ChatAi";

function ChemicalReactionsAndEquations() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("theory");
  const [feedback, setFeedback] = useState("");
  const [message, setMessage] = useState("");
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [score, setScore] = useState(null);

  const experiment = {
    title: "Chemical Reactions and Equations",
    theory: (
      <>
        <h2 className="text-xl font-bold mt-4">Aim</h2>
        <p>
          To understand the law of conservation of mass by learning how to write and balance chemical equations correctly.
        </p>

        <h2 className="text-xl font-bold mt-4">Theory</h2>
        <p>
          A chemical equation is a symbolic representation of a chemical reaction in the form of symbols and formulae.
          Reactants are written on the left side, and products are written on the right side.
        </p>
        <h3 className="text-lg font-bold mt-3">Law of Conservation of Mass</h3>
        <p>
          According to the Law of Conservation of Mass, mass can neither be created nor destroyed in a chemical reaction.
          Therefore, the total number of atoms of each element must be the same on both sides of a chemical equation.
          An equation that has an equal number of atoms of each element on both sides is called a <strong>Balanced Chemical Equation</strong>.
        </p>
        <h3 className="text-lg font-bold mt-3">Steps to Balance an Equation</h3>
        <ul className="list-disc pl-5 mb-4">
            <li>Write the unbalanced skeletal equation.</li>
            <li>Count the number of atoms of each element on the reactant (Left) and product (Right) sides.</li>
            <li>Start balancing the element that appears in the fewest compounds first.</li>
            <li>Add coefficients (numbers in front of molecules) to balance the atoms. Never change the subscripts (small numbers)!</li>
            <li>Recount all atoms to ensure they match perfectly on both sides.</li>
        </ul>
      </>
    ),
    procedure: [
      "Navigate to the simulation tab.",
      "Select a chemical reaction to balance.",
      "Observe the initial unbalanced state. The scale will be tipped if it is unbalanced.",
      "Adjust the coefficients (multipliers) for the Reactants and Products using the + and - buttons.",
      "Watch the atom counters update in real-time.",
      "Continue adjusting until the number of atoms for every element matches on both sides.",
      "When perfectly balanced, the system will confirm success!"
    ],
    video: "https://www.youtube.com/embed/AEyJ0MpddzQ",
    resources: [
      {
        title: "Balancing Chemical Equations - Khan Academy",
        link: "https://www.khanacademy.org/science/chemistry",
      },
      {
        title: "Chemical Equation Balancing Simulator",
        link: "https://phet.colorado.edu/en/simulations/balancing-chemical-equations",
      },
    ],
    feedback: "Please share your feedback on this experiment!",
    quiz: [
      {
        question: "Why must chemical equations be balanced?",
        options: ["To satisfy the law of conservation of energy", "To satisfy the law of conservation of mass", "To make the equation look neat", "To change the products"],
        answer: "To satisfy the law of conservation of mass",
      },
      {
        question: "When balancing an equation, what are you allowed to change?",
        options: ["The subscripts", "The chemical symbols", "The coefficients", "The products completely"],
        answer: "The coefficients",
      },
      {
        question: "Balance this equation: __ H₂ + __ O₂ -> __ H₂O",
        options: ["1, 1, 1", "2, 1, 2", "2, 2, 2", "1, 2, 1"],
        answer: "2, 1, 2",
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
        {activeTab === "simulation" && (<div className="flex justify-center w-full"><HelpChemicalEquations /></div>)}
        {activeTab === "queries" && <ChatInterface experiment="chemical reactions and equations" />}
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

export default ChemicalReactionsAndEquations;
