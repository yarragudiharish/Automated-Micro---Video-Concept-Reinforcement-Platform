import React, { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import emailjs from "emailjs-com";
import HelpSeriesParallelCircuits from "./help_SeriesParallelCircuits";
import ChatInterface from "./ChatAi";

function SeriesAndParallelCircuits() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("theory");
  const [feedback, setFeedback] = useState("");
  const [message, setMessage] = useState("");
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [score, setScore] = useState(null);

  const experiment = {
    title: "Series and Parallel Circuits",
    theory: (
      <>
        <h2 className="text-xl font-bold mt-4">Aim</h2>
        <p>
          To understand the differences between series and parallel circuits by analyzing how voltage, current, and resistance are distributed in each configuration.
        </p>

        <h2 className="text-xl font-bold mt-4">Theory</h2>
        <p>
          Electric circuits can be arranged in two fundamental ways: <strong>Series</strong> and <strong>Parallel</strong>. Both have distinct properties that make them suitable for different applications.
        </p>

        <h3 className="text-lg font-bold mt-3">Series Circuit</h3>
        <p>In a series circuit, components are connected end-to-end in a single path. Current has only ONE route to flow.</p>
        <ul className="list-disc pl-5 mb-4">
          <li><strong>Current (I):</strong> Same through all components — I_total = I₁ = I₂ = I₃</li>
          <li><strong>Voltage (V):</strong> Splits across components — V_total = V₁ + V₂ + V₃</li>
          <li><strong>Resistance (R):</strong> Adds up — R_total = R₁ + R₂ + R₃</li>
          <li>If one bulb fails, the <strong>entire circuit breaks</strong> (old Christmas lights!).</li>
        </ul>

        <h3 className="text-lg font-bold mt-3">Parallel Circuit</h3>
        <p>In a parallel circuit, components are connected across common points, providing multiple paths for current.</p>
        <ul className="list-disc pl-5 mb-4">
          <li><strong>Voltage (V):</strong> Same across all branches — V_total = V₁ = V₂ = V₃</li>
          <li><strong>Current (I):</strong> Splits across branches — I_total = I₁ + I₂ + I₃</li>
          <li><strong>Resistance (R):</strong> Decreases — 1/R_total = 1/R₁ + 1/R₂ + 1/R₃</li>
          <li>If one bulb fails, the <strong>others remain lit</strong> (household wiring!).</li>
        </ul>
      </>
    ),
    procedure: [
      "Navigate to the Simulation tab.",
      "Choose between 'Series Circuit' and 'Parallel Circuit' mode.",
      "Adjust the battery voltage and individual resistor values using the sliders.",
      "Observe how bulb brightness changes — brighter means more current through that bulb.",
      "In Series mode, try switching off one bulb to see the whole circuit fail.",
      "In Parallel mode, switch off one bulb and observe the other branches remain active.",
      "Note the calculated values for Total Resistance, Total Current, and individual Voltages."
    ],
    video: "https://www.youtube.com/embed/J4Vq-xHqUo8",
    resources: [
      { title: "Series vs Parallel Circuits - Khan Academy", link: "https://www.khanacademy.org/science/physics/circuits-topic" },
      { title: "Ohm's Law and Circuits - Wikipedia", link: "https://en.wikipedia.org/wiki/Series_and_parallel_circuits" },
    ],
    feedback: "Please share your feedback on this experiment!",
    quiz: [
      {
        question: "In a series circuit with 3 bulbs, if one bulb burns out, what happens to the others?",
        options: ["They get brighter", "They stay on normally", "They all go out", "They flicker"],
        answer: "They all go out",
      },
      {
        question: "In a parallel circuit, what is the same across all branches?",
        options: ["Current", "Resistance", "Voltage", "Power"],
        answer: "Voltage",
      },
      {
        question: "If two 10Ω resistors are connected in series, the total resistance is:",
        options: ["5Ω", "10Ω", "20Ω", "100Ω"],
        answer: "20Ω",
      },
      {
        question: "Household wiring uses which type of circuit?",
        options: ["Series", "Parallel", "Short circuit", "Open circuit"],
        answer: "Parallel",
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
        {activeTab === "simulation" && (<div className="flex justify-center w-full"><HelpSeriesParallelCircuits /></div>)}
        {activeTab === "queries" && <ChatInterface experiment="series and parallel circuits" />}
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

export default SeriesAndParallelCircuits;
