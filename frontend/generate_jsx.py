import re

html = open('../../Reel_42/index45.html', 'r', encoding='utf-8').read()
body_match = re.search(r'<body>(.*?)</body>', html, re.DOTALL)
body_content = body_match.group(1) if body_match else ''

jsx = body_content.replace('class=', 'className=').replace('for=', 'htmlFor=').replace("checked='checked'", "defaultChecked")
jsx = re.sub(r'<input([^>]*?)>', r'<input\1 />', jsx)
jsx = re.sub(r'<img([^>]*?)>', r'<img\1 />', jsx)
jsx = re.sub(r'<br>', r'<br />', jsx)

# Replace logo text to match the platform
jsx = jsx.replace('Solar explorer', 'Micro-Video Learning')
jsx = jsx.replace('in only CSS', 'Platform')

jsx_template = f"""import React from 'react';
import './LandingPage.css';
import {{ Link }} from 'react-router-dom';

export default function LandingPage() {{
  return (
    <div className="landing-page">
      {{/* Add Login Links */}}
      <div style={{{{ position: 'absolute', top: '20px', right: '20px', zIndex: 100, display: 'flex', gap: '15px' }}}}>
        <Link to="/teacher/login" style={{{{ color: 'white', textDecoration: 'none', padding: '8px 16px', border: '1px solid white', borderRadius: '4px', fontFamily: 'Montserrat', fontSize: '14px' }}}}>Teacher Login</Link>
        <Link to="/student/login" style={{{{ color: 'white', textDecoration: 'none', padding: '8px 16px', background: '#f39041', borderRadius: '4px', fontFamily: 'Montserrat', fontSize: '14px' }}}}>Student Login</Link>
      </div>
{jsx}
    </div>
  );
}}
"""

open('src/pages/LandingPage.jsx', 'w', encoding='utf-8').write(jsx_template)
print("Done")
