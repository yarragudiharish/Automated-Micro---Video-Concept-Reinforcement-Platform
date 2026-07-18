import React, { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import emailjs from "emailjs-com";
import HelpGraphingLinear from "./help_GraphingLinear";
import ChatInterface from "./ChatAi";

function GraphingLinearEquations() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("theory");
  const [feedback, setFeedback] = useState("");
  const [message, setMessage] = useState("");
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [score, setScore] = useState(null);

  const experiment = {
    title: "Graphing Linear Equations",
    theory: (
      <>
        <h2 className="text-xl font-bold mt-4">Aim</h2>
        <p>To understand the graphical representation of linear equations in two variables (y = mx + c) and to identify the slope and y-intercept from the graph.</p>

        <h2 className="text-xl font-bold mt-4">Theory</h2>
        <p>A <strong>linear equation</strong> is an equation of the first degree (highest power of the variable is 1). When graphed on a coordinate plane, it always forms a straight line.</p>

        <h3 className="text-lg font-bold mt-3">Standard Form: y = mx + c</h3>
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 my-3">
          <ul className="list-none space-y-2">
            <li><strong>m (Slope):</strong> Measures the steepness of the line. m = rise / run = Δy / Δx</li>
            <li><strong>c (Y-intercept):</strong> The point where the line crosses the Y-axis (when x = 0).</li>
          </ul>
        </div>

        <h3 className="text-lg font-bold mt-3">Effect of Slope (m)</h3>
        <ul className="list-disc pl-5 mb-4">
          <li><strong>m {">"} 0:</strong> Line rises from left to right (positive slope).</li>
          <li><strong>m {"<"} 0:</strong> Line falls from left to right (negative slope).</li>
          <li><strong>m = 0:</strong> Horizontal line (zero slope).</li>
          <li><strong>|m| {">"} 1:</strong> Steep line; <strong>|m| {"<"} 1:</strong> Shallow line.</li>
        </ul>

        <h3 className="text-lg font-bold mt-3">Finding X-intercept</h3>
        <p>Set y = 0 and solve for x: <code className="bg-gray-100 px-2 py-1 rounded">x = -c/m</code></p>
      </>
    ),
    procedure: [
      "Open the Simulation tab to access the graphing tool.",
      "Adjust the Slope (m) slider to change the angle of the line.",
      "Adjust the Y-Intercept (c) slider to shift the line up or down.",
      "Observe the equation y = mx + c updating in real-time above the graph.",
      "Read the X-intercept and Y-intercept highlighted on the graph.",
      "Try entering specific equations using the input fields.",
      "Compare two lines at once by enabling the second line toggle."
    ],
    video: "https://www.youtube.com/embed/MXV65i9g1Xg",
    resources: [
      { title: "Linear Equations - Khan Academy", link: "https://www.khanacademy.org/math/algebra/x2f8bb11595b61c86:linear-equations-graphs" },
      { title: "Slope-Intercept Form - Wikipedia", link: "https://en.wikipedia.org/wiki/Linear_equation" },
    ],
    feedback: "Please share your feedback on this experiment!",
    quiz: [
      {
        question: "In y = mx + c, what does 'm' represent?",
        options: ["Y-intercept", "X-intercept", "Slope", "Constant"],
        answer: "Slope",
      },
      {
        question: "What is the y-intercept of the line y = 3x + 5?",
        options: ["3", "5", "-5", "0"],
        answer: "5",
      },
      {
        question: "A line with slope m = -2 is:",
        options: ["Rising left to right", "Horizontal", "Falling left to right", "Vertical"],
        answer: "Falling left to right",
      },
      {
        question: "What is the x-intercept of y = 2x - 6?",
        options: ["3", "-3", "6", "-6"],
        answer: "3",
      }
    ],
  };

  const handleOptionChange = (questionIndex, option) => setSelectedAnswers({ ...selectedAnswers, [questionIndex]: option });
  const handleSubmitQuiz = () => {
    let correct = 0;
    experiment.quiz.forEach((q, i) => { if (selectedAnswers[i] === q.answer) correct++; });
    setScore(correct);
  };
  const sendFeedback = (e) => {
    e.preventDefault();
    if (!feedback.trim()) { setMessage("Please enter your feedback."); return; }
    emailjs.send("service_0updalp", "template_gga1aol", { user_name: "Student", user_email: "student@example.com", from_name: "Vision Lab", message: feedback }, "eQ_JCPczgpDZ1uk7d")
      .then(() => { setMessage("Thank you!"); setFeedback(""); })
      .catch(() => setMessage("Error sending feedback."));
  };

  return (
    <div className="page-container bg-slate-50 min-h-screen w-full"><div className="main-content">
      <button onClick={() => navigate("/math")} className="flex items-center gap-2 text-blue-600 hover:text-blue-800 mb-6">
        <ArrowLeft className="w-4 h-4" /> Back to Math
      </button>
      <h1 className="text-3xl font-bold text-purple-600 mb-4">{experiment.title}</h1>
      <div className="flex flex-wrap gap-2 mb-6 border-b pb-2">
        {["theory","procedure","simulation","queries","video","resources","quiz","feedback"].map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)} className={`px-4 py-2 rounded-md ${activeTab === tab ? "bg-purple-300 font-bold" : "bg-gray-200"}`}>
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>
      <div className="bg-white p-6 rounded-lg shadow-md">
        {activeTab === "theory" && <div className="text-gray-700">{experiment.theory}</div>}
        {activeTab === "procedure" && (
          <div>
            <h2 className="text-2xl font-semibold text-purple-600 mb-4">Procedure</h2>
            <div className="bg-purple-50 p-5 rounded-lg">
              <ol className="list-none pl-0">
                {experiment.procedure.map((step, i) => (
                  <li key={i} className="mb-4 flex items-start">
                    <div className="flex-shrink-0 w-8 h-8 bg-purple-500 text-white rounded-full flex items-center justify-center mr-3 mt-1">{i+1}</div>
                    <div className="bg-white p-3 rounded-md shadow-sm flex-grow"><p className="text-gray-700">{step}</p></div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        )}
        {activeTab === "simulation" && (<div className="flex justify-center w-full"><HelpGraphingLinear /></div>)}
        {activeTab === "queries" && <ChatInterface experiment="graphing linear equations" />}
        {activeTab === "video" && <iframe width="100%" height="500" src={experiment.video} title="Video" className="rounded-md mx-auto block" allowFullScreen></iframe>}
        {activeTab === "resources" && (
          <ul className="list-disc pl-5">
            {experiment.resources.map((r, i) => <li key={i} className="mb-2"><a href={r.link} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">{r.title}</a></li>)}
          </ul>
        )}
        {activeTab === "quiz" && (
          <div>
            {experiment.quiz.map((q, i) => (
              <div key={i} className="mb-6">
                <p className="font-semibold mb-2">{i+1}. {q.question}</p>
                {q.options.map((opt, j) => (
                  <div key={j} className="flex items-center mb-2">
                    <input type="radio" name={`q-${i}`} checked={selectedAnswers[i] === opt} onChange={() => handleOptionChange(i, opt)} className="mr-2" />
                    <label className="text-gray-700">{opt}</label>
                  </div>
                ))}
              </div>
            ))}
            <button onClick={handleSubmitQuiz} className="px-6 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700">Submit Quiz</button>
            {score !== null && <p className="mt-4 text-lg font-bold text-green-600">Score: {score} / {experiment.quiz.length}</p>}
          </div>
        )}
        {activeTab === "feedback" && (
          <div>
            <textarea className="w-full border p-3 rounded-md" rows="4" placeholder="Your feedback..." value={feedback} onChange={e => setFeedback(e.target.value)}></textarea>
            <button onClick={sendFeedback} className="mt-3 px-6 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700">Submit</button>
            {message && <p className="mt-4 text-green-600">{message}</p>}
          </div>
        )}
      </div>
    </div></div>
  );
}

export default GraphingLinearEquations;
