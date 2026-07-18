import React, { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import emailjs from "emailjs-com";
import HelpPlantParts from "./help_PlantParts";
import ChatInterface from "./ChatAi";

function PlantPartsIdentification() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("theory");
  const [feedback, setFeedback] = useState("");
  const [message, setMessage] = useState("");
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [score, setScore] = useState(null);

  const experiment = {
    title: "Plant Parts Identification",
    theory: (
      <>
        <h2 className="text-xl font-bold mt-4">Aim</h2>
        <p>
          To identify the major external parts of a flowering plant and understand the specific function each part performs for the plant's growth, survival, and reproduction.
        </p>

        <h2 className="text-xl font-bold mt-4">Theory</h2>
        <p>
          A typical flowering plant (Angiosperm) is composed of two main organ systems: the <strong>Root System</strong> (underground) and the <strong>Shoot System</strong> (above ground). Each part has a unique and essential role.
        </p>

        <h3 className="text-lg font-bold mt-3">Parts and Their Functions</h3>
        <ul className="list-disc pl-5 mb-4">
          <li><strong>Roots:</strong> Anchor the plant in soil; absorb water and minerals from the soil; sometimes store food (e.g., carrot, radish).</li>
          <li><strong>Stem:</strong> Provides structural support; transports water and nutrients between roots and leaves through vascular tissue (Xylem & Phloem); may store food and water.</li>
          <li><strong>Leaves:</strong> The primary site of <strong>photosynthesis</strong> — the process of making food using sunlight, water, and CO₂. Also responsible for transpiration (water loss through stomata).</li>
          <li><strong>Flower:</strong> The reproductive organ of the plant. Contains male (Stamen) and female (Pistil/Carpel) reproductive parts. Attracts pollinators to facilitate fertilization.</li>
          <li><strong>Fruit:</strong> Develops from the flower after fertilization; protects the seeds and aids in their dispersal.</li>
          <li><strong>Seeds:</strong> Contain the embryo of a new plant and a food store. Germinate under the right conditions to form a new plant.</li>
        </ul>
      </>
    ),
    procedure: [
      "Go to the Simulation tab to access the Interactive Plant Diagram.",
      "You will see a full illustration of a flowering plant.",
      "Hover over or click on different highlighted zones on the plant.",
      "A label and function description will appear for the selected part.",
      "Try the Label Quiz mode — click on an unlabelled part and guess which plant part it is.",
      "After identifying all parts, check your score and review the correct answers."
    ],
    video: "https://www.youtube.com/embed/9PkM_PkPMTE",
    resources: [
      {
        title: "Parts of a Plant - Khan Academy",
        link: "https://www.khanacademy.org/science/biology/plants",
      },
      {
        title: "Plant Anatomy - Wikipedia",
        link: "https://en.wikipedia.org/wiki/Plant_anatomy",
      },
    ],
    feedback: "Please share your feedback on this experiment!",
    quiz: [
      {
        question: "Which part of the plant is primarily responsible for making food through photosynthesis?",
        options: ["Root", "Stem", "Leaf", "Flower"],
        answer: "Leaf",
      },
      {
        question: "What is the main function of the roots?",
        options: [
          "To produce seeds",
          "To absorb sunlight",
          "To anchor the plant and absorb water & minerals",
          "To carry out photosynthesis"
        ],
        answer: "To anchor the plant and absorb water & minerals",
      },
      {
        question: "Which part of the plant develops into fruit after fertilization?",
        options: ["Leaf", "Stem", "Root", "Flower"],
        answer: "Flower",
      },
      {
        question: "What is the vascular tissue that transports water from roots to leaves called?",
        options: ["Phloem", "Xylem", "Epidermis", "Cortex"],
        answer: "Xylem",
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
        {["theory", "procedure", "simulation", "queries", "video", "resources", "quiz", "feedback"].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-md ${activeTab === tab ? "bg-orange-300 font-bold" : "bg-gray-200"}`}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>
      <div className="bg-white p-6 rounded-lg shadow-md">
        {activeTab === "theory" && <div className="text-gray-700">{experiment.theory}</div>}
        {activeTab === "procedure" && (
          <div className="procedure-section">
            <h2 className="text-2xl font-semibold text-orange-600 mb-4">Experimental Procedure</h2>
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
        {activeTab === "simulation" && (<div className="flex justify-center w-full"><HelpPlantParts /></div>)}
        {activeTab === "queries" && <ChatInterface experiment="plant parts identification" />}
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

export default PlantPartsIdentification;
