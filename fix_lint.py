import os
import re

utils_dir = r"c:\Users\munis\.gemini\antigravity\scratch\micro_video_learning\frontend\src\utils"

# help_Something -> Help_Something
for filename in os.listdir(utils_dir):
    if filename.endswith(".jsx") or filename.endswith(".js"):
        filepath = os.path.join(utils_dir, filename)
        with open(filepath, "r", encoding="utf-8") as f:
            content = f.read()
        
        # Replace instances of help_ with Help_ if followed by a letter
        # This will cover const help_ = ... and export default help_ ...
        new_content = re.sub(r'\bhelp_([a-zA-Z0-9_]+)\b', r'Help_\1', content)
        
        if new_content != content:
            with open(filepath, "w", encoding="utf-8") as f:
                f.write(new_content)
            print(f"Fixed {filename}")

