import React, { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import emailjs from "emailjs-com";
import HelpTriangleSimilarity from "./help_TriangleSimilarity";
import ChatInterface from "./ChatAi";

function TriangleSimilarity() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("theory");
  const [feedback, setFeedback] = useState("");
  const [message, setMessage] = useState("");
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [score, setScore] = useState(null);

  const experiment = {
    title: "Triangle Similarity",
    theory: (
      <>
        <h2 className="text-xl font-bold mt-4">Aim</h2>
        <p>
          To investigate and verify the properties of similar triangles using the three similarity criteria: AA (Angle-Angle), SAS (Side-Angle-Side), and SSS (Side-Side-Side).
        </p>

        <h2 className="text-xl font-bold mt-4">Theory</h2>
        <p>
          Two triangles are <strong>similar</strong> if they have the same shape but not necessarily the same size. Their corresponding angles are equal and their corresponding sides are proportional.
        </p>

        <h3 className="text-lg font-bold mt-3">Similarity Criteria</h3>
        <ul className="list-disc pl-5 mb-4">
          <li><strong>AA (Angle-Angle):</strong> If two angles of one triangle are equal to two corresponding angles of another triangle, the triangles are similar.</li>
          <li><strong>SAS (Side-Angle-Side):</strong> If one angle of a triangle is equal to one angle of another triangle, and the sides including these angles are proportional, the triangles are similar.</li>
          <li><strong>SSS (Side-Side-Side):</strong> If all three corresponding sides of two triangles are proportional, the triangles are similar.</li>
        </ul>

        <h3 className="text-lg font-bold mt-3">Key Properties</h3>
        <ul className="list-disc pl-5 mb-4">
          <li>Corresponding angles are <strong>equal</strong>.</li>
          <li>Corresponding sides are in the <strong>same ratio</strong> (called the scale factor).</li>
          <li>Ratio of areas = (Scale factor)².</li>
          <li>Ratio of perimeters = Scale factor.</li>
        </ul>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 my-3 text-center">
          <p className="text-xl font-mono font-bold text-blue-800">AB/DE = BC/EF = CA/FD = k (scale factor)</p>
          <p className="text-sm text-gray-600 mt-2">where △ABC ~ △DEF</p>
        </div>
      </>
    ),
    procedure: [
      "Navigate to the Simulation tab.",
      "A base triangle (blue) is shown with adjustable vertices.",
      "Use the Scale Factor slider to create a second similar triangle (orange).",
      "Observe that all three pairs of corresponding angles remain equal.",
      "Check the side ratios in the measurements panel — they should all equal the scale factor.",
      "Switch the similarity criterion (AA / SAS / SSS) and observe the verification.",
      "Try rotating/reflecting the second triangle to confirm similarity still holds."
    ],
    video: "https://www.youtube.com/embed/8h-BeLqfa3E",
    resources: [
      { title: "Similar Triangles - Khan Academy", link: "https://www.khanacademy.org/math/geometry/hs-geo-similarity" },
      { title: "Triangle Similarity - Wikipedia", link: "https://en.wikipedia.org/wiki/Similarity_(geometry)" },
    ],
    feedback: "Please share your feedback on this experiment!",
    quiz: [
      {
        question: "Two triangles are similar if their corresponding angles are equal and corresponding sides are:",
        options: ["Equal", "Proportional", "Parallel", "Perpendicular"],
        answer: "Proportional",
      },
      {
        question: "Which criterion states that two triangles are similar if two angles of one equal two angles of the other?",
        options: ["SSS", "SAS", "AA", "RHS"],
        answer: "AA",
      },
      {
        question: "If △ABC ~ △DEF with scale factor k = 3, what is the ratio of their areas?",
        options: ["3", "6", "9", "27"],
        answer: "9",
      },
      {
        question: "In △ABC ~ △DEF, if AB = 6 cm and DE = 4 cm, and BC = 9 cm, then EF = ?",
        options: ["3 cm", "6 cm", "12 cm", "13.5 cm"],
        answer: "6 cm",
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
        {activeTab === "simulation" && (<div className="flex justify-center w-full"><HelpTriangleSimilarity /></div>)}
        {activeTab === "queries" && <ChatInterface experiment="triangle similarity" />}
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

export default TriangleSimilarity;
