import React, { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import emailjs from "emailjs-com";
import HelpFocalLength from "./help_FocalLength";
import ChatInterface from "./ChatAi";

function FocalLengthMirrors() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("theory");
  const [feedback, setFeedback] = useState("");
  const [message, setMessage] = useState("");
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [score, setScore] = useState(null);

  const experiment = {
    title: "Focal Length of Concave and Convex Mirrors",
    theory: (
      <>
        <h2 className="text-xl font-bold mt-4">Aim</h2>
        <p>
          To determine the focal length of a concave mirror and a convex mirror by using the mirror formula and by observing image formation at various object distances.
        </p>

        <h2 className="text-xl font-bold mt-4">Theory</h2>
        <p>
          Curved mirrors are sections of a hollow sphere. They are of two types:
        </p>
        <ul className="list-disc pl-5 mb-4">
          <li><strong>Concave Mirror:</strong> The reflecting surface is on the inner side of the curve. It <strong>converges</strong> parallel rays of light to a real focal point in front of the mirror.</li>
          <li><strong>Convex Mirror:</strong> The reflecting surface is on the outer side of the curve. It <strong>diverges</strong> parallel rays of light, appearing to originate from a virtual focal point behind the mirror.</li>
        </ul>

        <h3 className="text-lg font-bold mt-3">Key Terms</h3>
        <ul className="list-disc pl-5 mb-4">
          <li><strong>Pole (P):</strong> The midpoint of the mirror surface.</li>
          <li><strong>Centre of Curvature (C):</strong> The centre of the sphere of which the mirror is a part.</li>
          <li><strong>Radius of Curvature (R):</strong> The distance PC. R = 2f.</li>
          <li><strong>Principal Focus (F):</strong> The point where parallel rays meet (or appear to diverge from) after reflection.</li>
          <li><strong>Focal Length (f):</strong> The distance PF. f = R/2.</li>
        </ul>

        <h3 className="text-lg font-bold mt-3">Mirror Formula</h3>
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 my-3 text-center">
          <p className="text-2xl font-mono font-bold text-blue-800">1/f = 1/v + 1/u</p>
          <p className="text-sm text-gray-600 mt-2">where: <strong>f</strong> = focal length, <strong>v</strong> = image distance, <strong>u</strong> = object distance</p>
          <p className="text-sm text-gray-500 mt-1">(All distances measured from the pole P. Sign convention: distances in the direction of incident light are positive.)</p>
        </div>

        <h3 className="text-lg font-bold mt-3">Sign Convention (New Cartesian)</h3>
        <ul className="list-disc pl-5 mb-4">
          <li>Distances measured in the direction of incident light (left to right) are <strong>positive (+)</strong>.</li>
          <li>Distances measured opposite to the direction of incident light are <strong>negative (−)</strong>.</li>
          <li>For a concave mirror: <strong>f is negative (−)</strong>.</li>
          <li>For a convex mirror: <strong>f is positive (+)</strong>.</li>
        </ul>
      </>
    ),
    procedure: [
      "Open the Simulation tab and select the mirror type: Concave or Convex.",
      "Set the focal length (f) using the slider.",
      "Drag the Object to different positions along the principal axis using the slider.",
      "Observe the image position, nature (real/virtual), and size as you move the object.",
      "Note the values of object distance (u), image distance (v), and calculated focal length.",
      "Verify that 1/f = 1/v + 1/u holds true for all positions.",
      "For the concave mirror, place the object at C (u = 2f) and observe the image forms at C as well.",
      "For the convex mirror, note that the image is always virtual, erect, and diminished regardless of object position."
    ],
    video: "https://www.youtube.com/embed/DqCCEjvuNcE",
    resources: [
      { title: "Curved Mirrors - Khan Academy", link: "https://www.khanacademy.org/science/physics/geometric-optics" },
      { title: "Mirror Formula - Wikipedia", link: "https://en.wikipedia.org/wiki/Curved_mirror" },
    ],
    feedback: "Please share your feedback on this experiment!",
    quiz: [
      {
        question: "What is the relationship between focal length (f) and radius of curvature (R)?",
        options: ["f = R", "f = 2R", "f = R/2", "f = R²"],
        answer: "f = R/2",
      },
      {
        question: "For a concave mirror with focal length 10 cm, where is the object placed if the image is formed at infinity?",
        options: ["At 5 cm", "At 10 cm (at F)", "At 20 cm (at C)", "At 30 cm"],
        answer: "At 10 cm (at F)",
      },
      {
        question: "A convex mirror always forms an image that is:",
        options: [
          "Real, inverted, and magnified",
          "Real, erect, and diminished",
          "Virtual, erect, and diminished",
          "Virtual, inverted, and magnified"
        ],
        answer: "Virtual, erect, and diminished",
      },
      {
        question: "Using the mirror formula, if u = -30 cm and f = -10 cm, what is v?",
        options: ["-15 cm", "+15 cm", "-7.5 cm", "+30 cm"],
        answer: "-15 cm",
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
        {activeTab === "simulation" && (<div className="flex justify-center w-full"><HelpFocalLength /></div>)}
        {activeTab === "queries" && <ChatInterface experiment="focal length of concave and convex mirrors" />}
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

export default FocalLengthMirrors;
