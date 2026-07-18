import React, { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import emailjs from "emailjs-com";
import HelpVelocityOfPulse from "./help_VelocityOfPulse";
import ChatInterface from "./ChatAi";

function VelocityOfPulseInString() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("theory");
  const [feedback, setFeedback] = useState("");
  const [message, setMessage] = useState("");
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [score, setScore] = useState(null);

  const experiment = {
    title: "Velocity of a Pulse in a String",
    theory: (
      <>
        <h2 className="text-xl font-bold mt-4">Aim</h2>
        <p>
          To study the factors affecting the velocity of a transverse wave pulse traveling through a stretched string, and to verify the relationship between velocity, tension, and linear mass density.
        </p>

        <h2 className="text-xl font-bold mt-4">Theory</h2>
        <p>
          When a string is given a sharp flick at one end, a transverse <strong>wave pulse</strong> travels along the string. The speed of this pulse depends on two key properties of the string:
        </p>

        <h3 className="text-lg font-bold mt-3">Key Formula</h3>
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 my-3 text-center">
          <p className="text-2xl font-mono font-bold text-blue-800">v = √(T / μ)</p>
          <p className="text-sm text-gray-600 mt-2">where:</p>
          <ul className="text-sm text-gray-700 list-none mt-1">
            <li><strong>v</strong> = velocity of the pulse (m/s)</li>
            <li><strong>T</strong> = Tension in the string (N)</li>
            <li><strong>μ</strong> (mu) = Linear mass density of string (kg/m)</li>
          </ul>
        </div>

        <h3 className="text-lg font-bold mt-3">Factors Affecting Velocity</h3>
        <ul className="list-disc pl-5 mb-4">
          <li><strong>Tension (T):</strong> Increasing tension increases the restoring force that pulls displaced segments back, making the pulse travel faster. Velocity is proportional to √T.</li>
          <li><strong>Linear Mass Density (μ):</strong> A heavier string (more mass per unit length) has greater inertia and resists motion, making the pulse travel slower. Velocity is inversely proportional to √μ.</li>
        </ul>

        <h3 className="text-lg font-bold mt-3">Linear Mass Density</h3>
        <p>
          Linear mass density (μ) is defined as the mass per unit length of the string:
        </p>
        <p className="font-mono bg-gray-100 p-2 mt-2 mb-4 inline-block rounded border border-gray-300">
          μ = m / L (kg/m)
        </p>
      </>
    ),
    procedure: [
      "Open the Simulation tab to access the virtual string experiment.",
      "Set the desired Tension (T) in Newtons using the slider.",
      "Set the Linear Mass Density (μ) of the string in kg/m.",
      "Click the 'Send Pulse' button to launch a transverse wave pulse along the string.",
      "Observe the animated pulse propagating from left to right.",
      "Note the calculated velocity displayed in the meter panel.",
      "Change the tension and observe how the pulse speed increases.",
      "Change the mass density and observe how a heavier string slows the pulse down.",
      "Record observations and verify: v = √(T/μ)."
    ],
    video: "https://www.youtube.com/embed/7cDAYFTXq3E",
    resources: [
      { title: "Wave Speed on a String - Khan Academy", link: "https://www.khanacademy.org/science/physics/mechanical-waves-and-sound" },
      { title: "Transverse Waves - Wikipedia", link: "https://en.wikipedia.org/wiki/Transverse_wave" },
    ],
    feedback: "Please share your feedback on this experiment!",
    quiz: [
      {
        question: "The formula for velocity of a pulse in a string is:",
        options: ["v = T × μ", "v = T / μ", "v = √(T / μ)", "v = √(μ / T)"],
        answer: "v = √(T / μ)",
      },
      {
        question: "If the tension in a string is increased 4 times, the velocity of the pulse becomes:",
        options: ["4 times", "2 times", "½ times", "16 times"],
        answer: "2 times",
      },
      {
        question: "A heavier string (higher μ) will have a _____ pulse velocity compared to a lighter string at the same tension.",
        options: ["Higher", "Lower", "Same", "Double"],
        answer: "Lower",
      },
      {
        question: "What is Linear Mass Density (μ)?",
        options: ["Mass of the string", "Length of the string", "Mass per unit length", "Density per unit volume"],
        answer: "Mass per unit length",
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
        {activeTab === "simulation" && (<div className="flex justify-center w-full"><HelpVelocityOfPulse /></div>)}
        {activeTab === "queries" && <ChatInterface experiment="velocity of pulse in string" />}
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

export default VelocityOfPulseInString;
