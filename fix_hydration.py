import os
import glob

directory = r"C:\Users\munis\.gemini\antigravity\scratch\micro_video_learning\frontend\src\utils\*.jsx"

for filepath in glob.glob(directory):
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()
    
    # Replace the <p> wrapping experiment.theory and feedback with <div>
    new_content = content.replace(
        '<p className="text-gray-700">{experiment.theory}</p>',
        '<div className="text-gray-700">{experiment.theory}</div>'
    ).replace(
        '<p className="text-gray-700 mb-4">{experiment.feedback}</p>',
        '<div className="text-gray-700 mb-4">{experiment.feedback}</div>'
    ).replace(
        '<p className="text-gray-700">{experiment.procedure}</p>',
        '<div className="text-gray-700">{experiment.procedure}</div>'
    )
    
    if new_content != content:
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(new_content)
        print(f"Fixed hydration error in {os.path.basename(filepath)}")
