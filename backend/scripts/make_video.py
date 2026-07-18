import sys
import json
import os
import urllib.request
import urllib.parse
from gtts import gTTS
from PIL import Image, ImageDraw, ImageFont
import PIL.Image

if not hasattr(PIL.Image, 'ANTIALIAS'):
    PIL.Image.ANTIALIAS = PIL.Image.Resampling.LANCZOS

try:
    from moviepy.editor import ImageClip, AudioFileClip, ColorClip, CompositeVideoClip, concatenate_videoclips
except ImportError:
    print("moviepy not found. Installing...")
    sys.exit(1)

def wrap_text(text, font, max_width, draw):
    lines = []
    words = text.split()
    while words:
        line = ''
        while words and draw.textlength(line + words[0], font=font) <= max_width:
            line += (words.pop(0) + ' ')
        lines.append(line.strip())
    return lines

def create_video(script_json_path, output_mp4_path):
    with open(script_json_path, 'r', encoding='utf-8') as f:
        script_data = json.load(f)
    
    clips = []
    all_temp_files = []
    width, height = 1920, 1080
    
    for idx, item in enumerate(script_data):
        slide_num = item.get("slide", idx+1)
        title = item.get("title", "")
        
        # Handle fallback for older scripts vs new scripts
        caption = item.get("caption", "")
        content = item.get("content", [])
        if not caption and content:
            if isinstance(content, list): caption = ' '.join([str(c) for c in content])
            else: caption = str(content)
            
        query = item.get("image_prompt", item.get("keyword_query", title))
        narration = item.get("narration", "...")
        if not str(narration).strip(): narration = "..."
            
        # 1. Gen Voice
        tts = gTTS(text=str(narration), lang='en', slow=False)
        audio_path = f"temp_audio_{slide_num}.mp3"
        tts.save(audio_path)
        all_temp_files.append(audio_path)
        
        audio_clip = AudioFileClip(audio_path)
        total_duration = audio_clip.duration + 1.0
        
        # 2. Download background image representing the concept
        temp_bg = f"temp_bg_{slide_num}.jpg"
        try:
            safe_query = urllib.parse.quote(str(query) + " educational aesthetic vivid 3d illustration diagram")
            img_url = f"https://image.pollinations.ai/prompt/{safe_query}?width=1920&height=1080&nologo=true"
            req = urllib.request.Request(img_url, headers={'User-Agent': 'Mozilla/5.0'})
            with urllib.request.urlopen(req) as response, open(temp_bg, 'wb') as out_file:
                out_file.write(response.read())
        except Exception:
            Image.new('RGB', (width, height), (30,41,59)).save(temp_bg)
        
        all_temp_files.append(temp_bg)
        
        # We use MoviePy CompositeVideoClip to animate (Ken Burns)
        base_img_clip = ImageClip(temp_bg).set_duration(total_duration)
        
        # True dynamic Ken Burns effect: Zoom IN smoothly while panning
        def zoom(t):
            # scale from 1.0x to 1.15x over the total duration
            return 1.0 + 0.15 * (t / total_duration)

        animated_bg = base_img_clip.resize(zoom)
        
        def pan_and_scan(t):
            # Centered but slowly drifting while zooming
            # The clip is larger than canvas, so we drift by small negative shifts
            x_shift = -int(150 * (t / total_duration))
            y_shift = -int(50 * (t / total_duration))
            return (x_shift, y_shift)
            
        animated_bg = animated_bg.set_position(pan_and_scan)
        
        # Dark semi-transparent gradient/overlay at the bottom for caption
        overlay_height = 400
        overlay_clip = ColorClip(size=(width, overlay_height), color=(0,0,0)).set_opacity(0.85).set_position(('center', 'bottom')).set_duration(total_duration)
        
        # Generate Text frames manually with PIL for better rendering
        temp_text_img = f"temp_text_{slide_num}.png"
        txt_img = Image.new('RGBA', (width, height), (0,0,0,0))
        draw = ImageDraw.Draw(txt_img)
        
        try:
            caption_font = ImageFont.truetype("arial.ttf", 60)
        except:
            caption_font = ImageFont.load_default()
            
        # Make caption cinematic by removing the top title strip entirely
        # Render only the cinematic subtitles at the bottom
        y_text = height - overlay_height + 80
        lines = wrap_text(str(caption), caption_font, width - 200, draw)
        for line in lines:
            line_w = draw.textlength(line, font=caption_font)
            draw.text(((width - line_w) / 2, y_text), line, font=caption_font, fill=(255, 255, 255))
            y_text += 80
            
        txt_img.save(temp_text_img)
        all_temp_files.append(temp_text_img)
        
        # Combine
        text_layer = ImageClip(temp_text_img).set_duration(total_duration).set_position('center')
        scene = CompositeVideoClip([animated_bg, overlay_clip, text_layer], size=(width, height)).set_audio(audio_clip)
        
        if len(clips) > 0:
            scene = scene.fadein(0.5)
            
        clips.append(scene)
        
    final_video = concatenate_videoclips(clips, method="compose")
    final_video.write_videofile(
        output_mp4_path, 
        fps=12, preset="ultrafast", 
        threads=4,
        codec="libx264", 
        audio_codec="aac", 
        temp_audiofile="temp-audio.m4a", 
        remove_temp=False
    )
    
    final_video.close()
    for c in clips:
        c.close()

    all_temp_files.append("temp-audio.m4a")
    for f in all_temp_files:
        try:
            if os.path.exists(f): os.remove(f)
        except OSError:
            pass

if __name__ == "__main__":
    if len(sys.argv) < 3:
        print("Usage: make_video.py <input.json> <output.mp4>")
        sys.exit(1)
    create_video(sys.argv[1], sys.argv[2])
