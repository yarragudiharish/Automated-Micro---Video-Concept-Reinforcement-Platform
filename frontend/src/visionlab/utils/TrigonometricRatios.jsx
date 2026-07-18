import React, { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import emailjs from "emailjs-com";
import HelpTrigonometricRatios from "./help_TrigonometricRatios";
import ChatInterface from "./ChatAi";

function TrigonometricRatios() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("theory");
  const [feedback, setFeedback] = useState("");
  const [message, setMessage] = useState("");
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [score, setScore] = useState(null);

  const experiment = {
    title: "Trigonometric Ratios",
    theory: (
      <>
        <h2 className="text-xl font-bold mt-4">Aim</h2>
        <p>
          To understand and apply the six trigonometric ratios (sin, cos, tan, cosec, sec, cot) in a right-angled triangle and verify their values for standard angles (0°, 30°, 45°, 60°, 90°).
        </p>

        <h2 className="text-xl font-bold mt-4">Theory</h2>
        <p>
          In a right-angled triangle with angle θ, the three sides are:
        </p>
        <ul className="list-disc pl-5 mb-4">
          <li><strong>Hypotenuse (H):</strong> The side opposite the right angle (longest side).</li>
          <li><strong>Opposite (O):</strong> The side opposite to the angle θ.</li>
          <li><strong>Adjacent (A):</strong> The side next to angle θ (not the hypotenuse).</li>
        </ul>

        <h3 className="text-lg font-bold mt-3">The Six Trigonometric Ratios</h3>
        <div className="grid grid-cols-2 gap-3 my-4">
          {[
            { name: "sin θ", formula: "Opposite / Hypotenuse", color: "blue" },
            { name: "cos θ", formula: "Adjacent / Hypotenuse", color: "green" },
            { name: "tan θ", formula: "Opposite / Adjacent", color: "orange" },
            { name: "cosec θ", formula: "Hypotenuse / Opposite", color: "purple" },
            { name: "sec θ", formula: "Hypotenuse / Adjacent", color: "red" },
            { name: "cot θ", formula: "Adjacent / Opposite", color: "yellow" },
          ].map(r => (
            <div key={r.name} className={`bg-${r.color}-50 border border-${r.color}-200 rounded-lg p-3`}>
              <p className={`font-bold text-${r.color}-700`}>{r.name}</p>
              <p className="font-mono text-sm text-gray-700">= {r.formula}</p>
            </div>
          ))}
        </div>

        <h3 className="text-lg font-bold mt-3">Standard Angle Values</h3>
        <div className="overflow-x-auto mt-2 mb-4">
          <table className="w-full text-sm border-collapse border border-gray-300">
            <thead>
              <tr className="bg-gray-100">
                {["Angle", "0°", "30°", "45°", "60°", "90°"].map(h => (
                  <th key={h} className="border border-gray-300 px-3 py-2 text-center">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[
                ["sin θ", "0", "1/2", "1/√2", "√3/2", "1"],
                ["cos θ", "1", "√3/2", "1/√2", "1/2", "0"],
                ["tan θ", "0", "1/√3", "1", "√3", "∞"],
              ].map(row => (
                <tr key={row[0]}>
                  {row.map((cell, i) => (
                    <td key={i} className="border border-gray-300 px-3 py-2 text-center font-mono">{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h3 className="text-lg font-bold mt-3">Memory Trick — SOH CAH TOA</h3>
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 my-2">
          <p><strong>S</strong>OH → <strong>S</strong>in = <strong>O</strong>pposite / <strong>H</strong>ypotenuse</p>
          <p><strong>C</strong>AH → <strong>C</strong>os = <strong>A</strong>djacent / <strong>H</strong>ypotenuse</p>
          <p><strong>T</strong>OA → <strong>T</strong>an = <strong>O</strong>pposite / <strong>A</strong>djacent</p>
        </div>
      </>
    ),
    procedure: [
      "Open the Simulation tab to access the interactive unit circle and right triangle.",
      "Drag the angle slider to set the value of θ (0° to 90°).",
      "Observe the right triangle updating in real-time — the Opposite, Adjacent, and Hypotenuse sides resize.",
      "Read the calculated values of sin θ, cos θ, and tan θ from the display panel.",
      "Click on standard angles (30°, 45°, 60°) to snap to classic values.",
      "Observe the unit circle visualization showing sin θ as the y-coordinate and cos θ as the x-coordinate.",
      "Try Quiz Mode to test your knowledge of standard trigonometric values."
    ],
    video: "https://www.youtube.com/embed/F21S9Wpi0y8",
    resources: [
      { title: "Trigonometric Ratios - Khan Academy", link: "https://www.khanacademy.org/math/trigonometry" },
      { title: "Trigonometry - Wikipedia", link: "https://en.wikipedia.org/wiki/Trigonometric_functions" },
    ],
    feedback: "Please share your feedback on this experiment!",
    quiz: [
      {
        question: "What is sin 30°?",
        options: ["√3/2", "1/2", "1/√2", "1"],
        answer: "1/2",
      },
      {
        question: "What does SOH in SOH-CAH-TOA stand for?",
        options: [
          "Sin = Opposite/Hypotenuse",
          "Sin = Adjacent/Hypotenuse",
          "Sec = Opposite/Hypotenuse",
          "Sin = Opposite/Adjacent"
        ],
        answer: "Sin = Opposite/Hypotenuse",
      },
      {
        question: "What is tan 45°?",
        options: ["0", "√3", "1/√2", "1"],
        answer: "1",
      },
      {
        question: "What is cos 60°?",
        options: ["√3/2", "1", "1/2", "0"],
        answer: "1/2",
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
      <button onClick={() => navigate("/math")} className="flex items-center gap-2 text-blue-600 hover:text-blue-800 mb-6">
        <ArrowLeft className="w-4 h-4" /> Back to Math
      </button>
      <h1 className="text-3xl font-bold text-purple-600 mb-4">{experiment.title}</h1>
      <div className="flex flex-wrap gap-2 mb-6 border-b pb-2">
        {["theory", "procedure", "simulation", "queries", "video", "resources", "quiz", "feedback"].map((tab) => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-md ${activeTab === tab ? "bg-purple-300 font-bold" : "bg-gray-200"}`}>
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>
      <div className="bg-white p-6 rounded-lg shadow-md">
        {activeTab === "theory" && <div className="text-gray-700">{experiment.theory}</div>}
        {activeTab === "procedure" && (
          <div>
            <h2 className="text-2xl font-semibold text-purple-600 mb-4">Experimental Procedure</h2>
            <div className="bg-purple-50 p-5 rounded-lg">
              <ol className="list-none pl-0">
                {experiment.procedure.map((step, index) => (
                  <li key={index} className="mb-4 flex items-start">
                    <div className="flex-shrink-0 w-8 h-8 bg-purple-500 text-white rounded-full flex items-center justify-center mr-3 mt-1">{index + 1}</div>
                    <div className="bg-white p-3 rounded-md shadow-sm flex-grow"><p className="text-gray-700">{step}</p></div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        )}
        {activeTab === "simulation" && (<div className="flex justify-center w-full"><HelpTrigonometricRatios /></div>)}
        {activeTab === "queries" && <ChatInterface experiment="trigonometric ratios" />}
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
            <button onClick={handleSubmitQuiz} className="px-6 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700">Submit Quiz</button>
            {score !== null && <p className="mt-4 text-lg font-bold text-green-600">Your Score: {score} / {experiment.quiz.length}</p>}
          </div>
        )}
        {activeTab === "feedback" && (
          <div>
            <p className="text-gray-700 mb-4">{experiment.feedback}</p>
            <textarea className="w-full border p-3 rounded-md" rows="4" placeholder="Write your feedback here..." value={feedback} onChange={(e) => setFeedback(e.target.value)}></textarea>
            <button onClick={sendFeedback} className="mt-3 px-6 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700">Submit</button>
            {message && <p className="mt-4 text-green-600">{message}</p>}
          </div>
        )}
      </div>
    </div></div>
  );
}

export default TrigonometricRatios;
