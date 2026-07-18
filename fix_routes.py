import os
import glob

directories = [
    r"C:\Users\munis\.gemini\antigravity\scratch\micro_video_learning\frontend\src\components\*.jsx",
    r"C:\Users\munis\.gemini\antigravity\scratch\micro_video_learning\frontend\src\utils\*.jsx"
]

for directory in directories:
    for filepath in glob.glob(directory):
        with open(filepath, 'r', encoding='utf-8') as f:
            content = f.read()
        
        # Replace navigate paths
        new_content = content.replace(
            'navigate("/home")',
            'navigate("/simulations")'
        ).replace(
            "navigate('/home')",
            "navigate('/simulations')"
        ).replace(
            'path: "/physics/ohms-law"',
            'path: "/physics/ohm\'s-law"'
        ).replace(
            'path: "/physics/verification-of-hookes-law"',
            'path: "/physics/verification-of-hooke\'s-law"'
        )
        
        if new_content != content:
            with open(filepath, 'w', encoding='utf-8') as f:
                f.write(new_content)
            print(f"Fixed navigation in {os.path.basename(filepath)}")
