import React, { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import emailjs from "emailjs-com";
import HelpSphereCalculator from "./help_SphereCalculator";
import ChatInterface from "./ChatAi";

function VolumeAndSurfaceAreaOfSpheres() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("theory");
  const [feedback, setFeedback] = useState("");
  const [message, setMessage] = useState("");
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [score, setScore] = useState(null);

  const experiment = {
    title: "Volume and Surface Area of Spheres",
    theory: (
      <>
        <h2 className="text-xl font-bold mt-4">Aim</h2>
        <p>
          To derive and verify the formulas for the surface area and volume of a sphere, and to explore how these measurements change when the radius is varied.
        </p>

        <h2 className="text-xl font-bold mt-4">Theory</h2>
        <p>
          A <strong>sphere</strong> is a perfectly round three-dimensional object where every point on its surface is equidistant from its center. That distance is called the <strong>radius (r)</strong>.
        </p>

        <h3 className="text-lg font-bold mt-3">Key Formulas</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-4">
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-5 text-center">
            <p className="text-sm text-blue-600 font-semibold uppercase tracking-wide mb-1">Surface Area</p>
            <p className="text-3xl font-mono font-bold text-blue-800">A = 4πr²</p>
            <p className="text-xs text-gray-500 mt-2">Units: cm² or m²</p>
            <p className="text-sm text-gray-600 mt-2">The surface area equals 4 times the area of a great circle (πr²) of the sphere.</p>
          </div>
          <div className="bg-purple-50 border border-purple-200 rounded-xl p-5 text-center">
            <p className="text-sm text-purple-600 font-semibold uppercase tracking-wide mb-1">Volume</p>
            <p className="text-3xl font-mono font-bold text-purple-800">V = (4/3)πr³</p>
            <p className="text-xs text-gray-500 mt-2">Units: cm³ or m³</p>
            <p className="text-sm text-gray-600 mt-2">The volume equals two-thirds of the volume of the smallest cylinder that can contain it.</p>
          </div>
        </div>

        <h3 className="text-lg font-bold mt-3">Important Relationships</h3>
        <ul className="list-disc pl-5 mb-4">
          <li><strong>Diameter:</strong> d = 2r</li>
          <li><strong>Circumference:</strong> C = 2πr</li>
          <li>When radius doubles (r → 2r): Surface Area becomes <strong>4×</strong> larger, Volume becomes <strong>8×</strong> larger.</li>
          <li>This square-cube relationship is fundamental to biology (cell size) and engineering (structural design).</li>
        </ul>

        <h3 className="text-lg font-bold mt-3">Real-World Examples</h3>
        <ul className="list-disc pl-5 mb-4">
          <li>Earth's approximate surface area: 5.1 × 10⁸ km²</li>
          <li>A football (soccer ball) has radius ≈ 11 cm → Surface Area ≈ 1520 cm²</li>
          <li>Soap bubbles and raindrops are spherical due to surface tension minimizing surface area for a given volume.</li>
        </ul>
      </>
    ),
    procedure: [
      "Open the Simulation tab to access the sphere calculator.",
      "Adjust the radius (r) slider from 1 cm to 20 cm.",
      "Observe the sphere visualization scaling in real-time.",
      "Read the calculated Surface Area (4πr²) and Volume ((4/3)πr³) values.",
      "Try doubling the radius — note that surface area increases 4× and volume 8×.",
      "Use the real-world objects panel to see radius estimates for familiar spheres.",
      "Compare two spheres side by side using the comparison mode."
    ],
    video: "https://www.youtube.com/embed/KZJPHoJ7qk0",
    resources: [
      { title: "Sphere Formulas - Khan Academy", link: "https://www.khanacademy.org/math/geometry/hs-geo-solids" },
      { title: "Sphere - Wikipedia", link: "https://en.wikipedia.org/wiki/Sphere" },
    ],
    feedback: "Please share your feedback on this experiment!",
    quiz: [
      {
        question: "What is the formula for the surface area of a sphere?",
        options: ["2πr²", "4πr²", "(4/3)πr³", "πr²h"],
        answer: "4πr²",
      },
      {
        question: "What is the formula for the volume of a sphere?",
        options: ["(2/3)πr³", "4πr³", "(4/3)πr³", "πr²h"],
        answer: "(4/3)πr³",
      },
      {
        question: "If the radius of a sphere is doubled, how does its volume change?",
        options: ["It doubles", "It triples", "It becomes 4 times", "It becomes 8 times"],
        answer: "It becomes 8 times",
      },
      {
        question: "A sphere has radius 7 cm. Its surface area (using π = 22/7) is:",
        options: ["616 cm²", "308 cm²", "1232 cm²", "154 cm²"],
        answer: "616 cm²",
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
        {activeTab === "simulation" && (<div className="flex justify-center w-full"><HelpSphereCalculator /></div>)}
        {activeTab === "queries" && <ChatInterface experiment="volume and surface area of spheres" />}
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

export default VolumeAndSurfaceAreaOfSpheres;
