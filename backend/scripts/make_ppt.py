import sys
import json
import os
import urllib.request
import urllib.parse

try:
    from pptx import Presentation
    from pptx.util import Inches, Pt
    from pptx.enum.text import PP_ALIGN
    from pptx.dml.color import RGBColor
except ImportError:
    print("python-pptx not found. Please install it using 'pip install python-pptx'")
    sys.exit(1)

def apply_cream_glassmorphism_style(prs):
    # Set slide dimensions (16:9)
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)

def create_presentation(script_json_path, output_pptx_path):
    print(f"Reading JSON from {script_json_path}...")
    try:
        with open(script_json_path, 'r', encoding='utf-8') as f:
            script_data = json.load(f)
    except Exception as e:
        print(f"Error reading JSON file: {e}")
        sys.exit(1)

    prs = Presentation()
    apply_cream_glassmorphism_style(prs)

    # PowerPoint built-in layouts:
    # 0 = Title Slide
    # 1 = Title and Content
    title_layout = prs.slide_layouts[0]
    content_layout = prs.slide_layouts[1]

    for item in script_data:
        slide_num = item.get("slide", 0)
        title_text = item.get("title", "")
        content = item.get("caption", item.get("content", []))
        narration = item.get("narration", "")

        if slide_num == 1:
            slide = prs.slides.add_slide(title_layout)
            title = slide.shapes.title
            subtitle = slide.placeholders[1]
            title.text = str(title_text)
            # Just simple formatting
            title.text_frame.paragraphs[0].font.size = Pt(54)
            title.text_frame.paragraphs[0].font.bold = True
            
            # Content mapping for title slide
            if isinstance(content, list):
                subtitle.text = '\n'.join([str(c) for c in content])
            else:
                subtitle.text = str(content)
        else:
            slide = prs.slides.add_slide(content_layout)
            title = slide.shapes.title
            title.text = str(title_text)
            title.text_frame.paragraphs[0].font.size = Pt(44)
            
            body = slide.shapes.placeholders[1]
            text_frame = body.text_frame
            
            if isinstance(content, list):
                for i, point in enumerate(content):
                    if i == 0:
                        p = text_frame.paragraphs[0]
                    else:
                        p = text_frame.add_paragraph()
                    p.text = str(point)
                    p.level = 0
            else:
                text_frame.text = str(content)

        # Download and inject AI Diagram/Image into the slide
        try:
            image_prompt = item.get("image_prompt", str(title_text) + " educational diagram clean design")
            safe_title = urllib.parse.quote(image_prompt)
            img_url = f"https://image.pollinations.ai/prompt/{safe_title}?width=500&height=500&nologo=true"
            temp_img_path = f"temp_diag_{slide_num}.jpg"
            
            # Use request with headers to bypass basic 403 bot-blocking
            req = urllib.request.Request(img_url, headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'})
            with urllib.request.urlopen(req) as response, open(temp_img_path, 'wb') as out_file:
                out_file.write(response.read())
            
            # Add to Title Slide (Layout 0) or Content Slide (Layout 1)
            if slide_num == 1:
                slide.shapes.add_picture(temp_img_path, Inches(5.1), Inches(4.5), width=Inches(3))
            else:
                slide.shapes.add_picture(temp_img_path, Inches(8.5), Inches(1.5), width=Inches(4))
                
            os.remove(temp_img_path)
        except Exception as e:
            print("Skipped image insertion:", e)

        # Add narration info in speaker notes!
        if slide.has_notes_slide:
            # wait, it inherits notes_slide on access
            pass
        notes_slide = slide.notes_slide
        notes_text_frame = notes_slide.notes_text_frame
        notes_text_frame.text = f"Narration / Script:\n{str(narration)}"

    print(f"Saving presentation to {output_pptx_path}...")
    prs.save(output_pptx_path)
    print("Done!")

if __name__ == "__main__":
    if len(sys.argv) < 3:
        print("Usage: make_ppt.py <input_json_path> <output_pptx_path>")
        sys.exit(1)

    input_json = sys.argv[1]
    output_pptx = sys.argv[2]
    create_presentation(input_json, output_pptx)
