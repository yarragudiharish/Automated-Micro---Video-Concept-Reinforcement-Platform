import React, { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import emailjs from "emailjs-com";
import HelpProbabilityHeads from "./help_ProbabilityHeads";
import ChatInterface from "./ChatAi";

function ProbabilityInHeadGames() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("theory");
  const [feedback, setFeedback] = useState("");
  const [message, setMessage] = useState("");
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [score, setScore] = useState(null);

  const experiment = {
    title: "Probability in Head Games",
    theory: (
      <>
        <h2 className="text-xl font-bold mt-4">Aim</h2>
        <p>To understand experimental and theoretical probability by simulating coin toss experiments and comparing results with expected values.</p>

        <h2 className="text-xl font-bold mt-4">Theory</h2>
        <p><strong>Probability</strong> is a measure of how likely an event is to occur, expressed as a number between 0 and 1.</p>
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 my-3 text-center">
          <p className="text-xl font-mono font-bold text-blue-800">P(Event) = Favourable Outcomes / Total Outcomes</p>
        </div>

        <h3 className="text-lg font-bold mt-3">Coin Toss Basics</h3>
        <ul className="list-disc pl-5 mb-4">
          <li>A fair coin has two outcomes: <strong>Head (H)</strong> and <strong>Tail (T)</strong>.</li>
          <li><strong>Theoretical Probability:</strong> P(Head) = 1/2 = 0.5 (50%)</li>
          <li><strong>Experimental Probability:</strong> Based on actual results. May differ from theoretical probability, but converges to it as the number of trials increases (Law of Large Numbers).</li>
        </ul>

        <h3 className="text-lg font-bold mt-3">Law of Large Numbers</h3>
        <p>As the number of coin tosses increases, the experimental probability of getting Heads approaches the theoretical probability of 0.5. With very few tosses, results may vary significantly from 50%.</p>

        <h3 className="text-lg font-bold mt-3">Multiple Coins</h3>
        <ul className="list-disc pl-5 mb-4">
          <li>P(2 Heads in 2 tosses) = 1/2 × 1/2 = <strong>1/4 = 0.25</strong></li>
          <li>P(At least 1 Head in 2 tosses) = <strong>3/4 = 0.75</strong></li>
        </ul>
      </>
    ),
    procedure: [
      "Open the Simulation tab to access the virtual coin toss lab.",
      "Select the number of coins to toss (1, 2, or 3).",
      "Choose the number of tosses (1, 10, 50, 100, or 1000).",
      "Click 'Toss Coins!' to run the experiment.",
      "Observe the animated coin results and the outcome tally.",
      "Compare the Experimental Probability bar with the Theoretical Probability (50%).",
      "Increase the number of tosses and observe the Law of Large Numbers in action."
    ],
    video: "https://www.youtube.com/embed/uzkc-qNVoOk",
    resources: [
      { title: "Probability - Khan Academy", link: "https://www.khanacademy.org/math/statistics-probability/probability-library" },
      { title: "Law of Large Numbers - Wikipedia", link: "https://en.wikipedia.org/wiki/Law_of_large_numbers" },
    ],
    feedback: "Please share your feedback on this experiment!",
    quiz: [
      {
        question: "What is the theoretical probability of getting a Head in a single fair coin toss?",
        options: ["1/4", "1/3", "1/2", "2/3"],
        answer: "1/2",
      },
      {
        question: "If a coin is tossed 100 times and Heads appears 48 times, the experimental probability of Heads is:",
        options: ["0.50", "0.48", "0.52", "0.25"],
        answer: "0.48",
      },
      {
        question: "What does the Law of Large Numbers state?",
        options: [
          "More tosses guarantee more Heads",
          "Experimental probability approaches theoretical probability as trials increase",
          "Probability always equals 0.5",
          "Coin tosses are not random"
        ],
        answer: "Experimental probability approaches theoretical probability as trials increase",
      },
      {
        question: "What is the probability of getting 2 Heads in 2 coin tosses?",
        options: ["1/2", "1/3", "1/4", "3/4"],
        answer: "1/4",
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
        {activeTab === "simulation" && (<div className="flex justify-center w-full"><HelpProbabilityHeads /></div>)}
        {activeTab === "queries" && <ChatInterface experiment="probability in head games" />}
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

export default ProbabilityInHeadGames;
