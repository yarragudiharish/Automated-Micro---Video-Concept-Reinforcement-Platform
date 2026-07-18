import os
import glob

directory = r"C:\Users\munis\.gemini\antigravity\scratch\micro_video_learning\frontend\src\utils\*.jsx"

old_tabs = """      <div className="flex gap-4 mb-6 border-b pb-2">
        {[
          "theory",
          "procedure",
          "queries",
          "simulation",
          "video",
          "resources",
          "feedback",
          "quiz",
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
      </div>"""

new_tabs = """      <div className="flex flex-wrap gap-2 mb-8 bg-white/80 backdrop-blur-md p-2 rounded-2xl shadow-sm border border-gray-100 justify-center md:justify-start">
        {[
          "theory",
          "procedure",
          "queries",
          "simulation",
          "video",
          "resources",
          "feedback",
          "quiz",
        ].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-5 py-2.5 rounded-xl font-semibold transition-all duration-300 capitalize ${
              activeTab === tab 
                ? "bg-blue-600 text-white shadow-md transform scale-105" 
                : "bg-transparent text-gray-600 hover:bg-gray-100 hover:text-blue-600"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>"""

old_container = """<div className="bg-white p-6 rounded-lg shadow-md">"""
new_container = """<div className="bg-white/95 backdrop-blur-md p-8 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.08)] border border-white/20">"""

old_title = """<h1 className="text-3xl font-bold text-orange-600 mb-4">"""
new_title = """<h1 className="text-4xl font-extrabold text-gray-900 tracking-tight mb-8">"""

for filepath in glob.glob(directory):
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()
    
    # Using replace carefully
    new_content = content.replace(old_tabs, new_tabs).replace(old_container, new_container).replace(old_title, new_title)
    
    if new_content != content:
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(new_content)
        print(f"Upgraded UI for {os.path.basename(filepath)}")
