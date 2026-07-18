import sys
import os
import json
import shutil
import urllib.request
import urllib.parse
import io
import concurrent.futures
import time

# Force UTF-8 stdout so emoji/unicode in print() never crash on Windows cp1252
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')
sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8', errors='replace')

try:
    from pptx import Presentation
    from pptx.util import Inches, Pt
except ImportError:
    print("python-pptx not found. Installing...")
    os.system(f"{sys.executable} -m pip install python-pptx")
    from pptx import Presentation
    from pptx.util import Inches, Pt

try:
    from PIL import Image, ImageDraw, ImageFont
except ImportError:
    print("Pillow not found. Installing...")
    os.system(f"{sys.executable} -m pip install Pillow")
    from PIL import Image, ImageDraw, ImageFont

try:
    import asyncio
    import edge_tts
except ImportError:
    print("edge-tts not found. Installing...")
    os.system(f"{sys.executable} -m pip install edge-tts asyncio")
    import asyncio
    import edge_tts

try:
    from moviepy.editor import ImageClip, AudioFileClip, concatenate_videoclips
except ImportError:
    print("moviepy not found. Installing...")
    os.system(f"{sys.executable} -m pip install moviepy==1.0.3")
    from moviepy.editor import ImageClip, AudioFileClip, concatenate_videoclips


# ─── Constants ────────────────────────────────────────────────────────────────
SLIDE_W, SLIDE_H = 1280, 720   # output resolution
MAX_SLIDES       = 20          # cap to avoid runaway jobs
TTS_WORKERS      = 4           # parallel TTS threads


# ─── Text Extraction Helpers ──────────────────────────────────────────────────

def get_speaker_notes(slide):
    """Extract speaker notes text from a slide — this is the teacher's script."""
    try:
        notes_slide = slide.notes_slide
        tf = notes_slide.notes_text_frame
        text = tf.text.strip()
        return text if text else ""
    except Exception:
        return ""

def get_slide_body_text(slide):
    """Extract all visible text from slide shapes (titles, text boxes, tables)."""
    parts = []
    for shape in slide.shapes:
        if shape.has_text_frame:
            for para in shape.text_frame.paragraphs:
                line = " ".join(run.text for run in para.runs).strip()
                if line:
                    parts.append(line)
        if shape.has_table:
            for row in shape.table.rows:
                row_texts = [cell.text.strip() for cell in row.cells if cell.text.strip()]
                if row_texts:
                    parts.append(" | ".join(row_texts))
    return " ".join(parts).strip()

def get_embedded_audio_path(slide, slide_num, temp_dir):
    """Try to extract embedded audio from the slide's media parts."""
    try:
        slide_part = slide.part
        for rel in slide_part.rels.values():
            if "audio" in rel.reltype.lower() or "media" in rel.reltype.lower():
                ext = os.path.splitext(rel.target_ref)[-1].lower()
                if ext in (".mp3", ".wav", ".m4a", ".ogg", ".wma", ".aac"):
                    audio_bytes = rel.target_part.blob
                    audio_path = os.path.join(temp_dir, f"embedded_audio_slide_{slide_num}{ext}")
                    with open(audio_path, "wb") as f:
                        f.write(audio_bytes)
                    print(f"  [OK] Extracted embedded audio: slide {slide_num}")
                    return audio_path
    except Exception as e:
        print(f"  [WARN] Could not check for embedded audio on slide {slide_num}: {e}")
    return None


# ─── Slide Image Export (Exact Native Slides) ───────────────────────────────

def export_slides_to_images(pptx_path, output_dir):
    """Export PPT slides as images using PowerPoint COM (Windows only).
    This guarantees 100% accuracy for diagrams, fonts, images, and layout."""
    try:
        import win32com.client
    except ImportError:
        print("pywin32 not found. Installing...")
        os.system(f"{sys.executable} -m pip install pywin32")
        import win32com.client

    print("[STEP 1/3] Opening PowerPoint to export exact slide images...")
    powerpoint = win32com.client.Dispatch("PowerPoint.Application")
    abs_pptx_path = os.path.abspath(pptx_path)
    abs_output_dir = os.path.abspath(output_dir)
    
    if not os.path.exists(abs_output_dir):
        os.makedirs(abs_output_dir)

    # Open without displaying window
    presentation = powerpoint.Presentations.Open(abs_pptx_path, WithWindow=False)
    # Export all slides as JPG to the target directory
    presentation.Export(abs_output_dir, "JPG")
    presentation.Close()
    powerpoint.Quit()
    print("  [OK] Exact slides exported as images.")


# ─── High-Quality Neural TTS Generation ──────────────────────────────────────

# Best neural voices for our supported languages
VOICE_MAP = {
    "en": "en-US-AriaNeural",      # High quality female US English
    "hi": "hi-IN-SwaraNeural",     # High quality female Hindi
    "te": "te-IN-ShrutiNeural",    # High quality female Telugu
}

def translate_text(text, target_lang):
    """Translate text to the target language using Google Translate internal API."""
    if target_lang == "en" or not text.strip():
        return text
    
    import urllib.request, urllib.parse, json
    
    # Split by common sentence delimiters to avoid URL length limits
    import re
    chunks = [c.strip() for c in re.split(r'(?<=[.!?|।])\s+', text) if c.strip()]
    if not chunks:
        chunks = [text.strip()]
        
    translated_chunks = []
    for chunk in chunks:
        try:
            url = f"https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl={target_lang}&dt=t&q={urllib.parse.quote(chunk)}"
            req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
            with urllib.request.urlopen(req, timeout=5) as response:
                data = json.loads(response.read().decode('utf-8'))
                if data and data[0]:
                    translated_chunks.append("".join([item[0] for item in data[0] if item[0]]))
                else:
                    translated_chunks.append(chunk)
        except Exception as e:
            print(f"  [WARN] Translation chunk failed: {e}")
            time.sleep(1) # Extra delay on failure
            translated_chunks.append(chunk)
            
    return " ".join(translated_chunks)

def generate_tts_for_slide(args):
    """Generate Neural TTS audio for one slide using Edge TTS."""
    slide_num, narration, temp_dir, lang = args
    audio_path = os.path.join(temp_dir, f"audio_slide_{slide_num}.mp3")
    try:
        # Truncate very long narrations to keep TTS fast (max ~400 words)
        words = narration.split()
        if len(words) > 400:
            narration = " ".join(words[:400])
            
        # Narration is already translated at this point
        pass
            
        # Get the corresponding high-quality neural voice, fallback to English
        voice = VOICE_MAP.get(lang, "en-US-AriaNeural")
        
        # Run Edge-TTS asynchronously within this worker thread (with retries)
        for attempt in range(3):
            try:
                asyncio.run(edge_tts.Communicate(text=narration, voice=voice).save(audio_path))
                if os.path.exists(audio_path) and os.path.getsize(audio_path) > 0:
                    print(f"  [TTS] ✅ Slide {slide_num} audio done ({len(narration)} chars, voice={voice})")
                    return slide_num, audio_path
            except Exception as e:
                print(f"  [TTS WARN] Slide {slide_num} attempt {attempt+1} failed: {e}")
                time.sleep(1.5)
                
        print(f"  [TTS ERR] ⚠️  Slide {slide_num} TTS failed after 3 attempts.")
        return slide_num, None
    except Exception as e:
        print(f"  [TTS] ⚠️  Slide {slide_num} TTS failed: {e}")
        return slide_num, None


# ─── Main Conversion ──────────────────────────────────────────────────────────

def create_video_from_ppt(pptx_path, output_mp4, lang="en"):
    t0 = time.time()
    print(f"[INFO] Processing: {pptx_path} (Language: {lang})")
    prs = Presentation(pptx_path)

    out_dir  = os.path.dirname(os.path.abspath(output_mp4))
    temp_dir = os.path.join(out_dir, f"temp_ppt_{os.getpid()}")
    os.makedirs(temp_dir, exist_ok=True)

    slides = list(prs.slides)
    total  = min(len(slides), MAX_SLIDES)
    print(f"[INFO] {total} slides to process (capped at {MAX_SLIDES})")

    # ── Step 1: Export exact slide images using PowerPoint ───────────────────
    export_slides_to_images(pptx_path, temp_dir)

    # PowerPoint usually creates a sub-folder named after the file basename
    base_name = os.path.splitext(os.path.basename(pptx_path))[0]
    export_folder = os.path.join(temp_dir, base_name)
    image_dir = export_folder if os.path.exists(export_folder) else temp_dir

    slide_images = sorted(
        [f for f in os.listdir(image_dir) if f.lower().endswith((".jpg", ".jpeg", ".png"))],
        key=lambda x: int("".join(filter(str.isdigit, x))) if any(c.isdigit() for c in x) else 0
    )

    image_paths = {}
    for i in range(total):
        if i < len(slide_images):
            image_paths[i + 1] = os.path.join(image_dir, slide_images[i])

    # ── Step 2: Extract narration text for each slide ─────────────────────────
    print(f"\n[STEP 2/3] Extracting narrations...")
    tts_tasks     = []   # (slide_num, narration, temp_dir) — for parallel TTS
    embedded_audio = {}  # slide_num → audio path (already have audio)

    for i, slide in enumerate(slides[:total]):
        slide_num  = i + 1
        audio_path = get_embedded_audio_path(slide, slide_num, temp_dir)

        if audio_path:
            embedded_audio[slide_num] = audio_path
        else:
            notes = get_speaker_notes(slide)
            body  = get_slide_body_text(slide)
            narration_parts = []
            if body:
                narration_parts.append(body)
            if notes:
                narration_parts.append(notes)
            narration = " ".join(narration_parts).strip()
            if not narration:
                # No content at all — display slide silently, skip TTS
                print(f"  [SKIP] Slide {slide_num} has no text — will show silently")
                continue
            if lang != "en":
                print(f"  [TRANSLATE] Translating slide {slide_num}...")
                narration = translate_text(narration, lang)
                time.sleep(0.5) # Prevent 429 Too Many Requests from Google Translate

            tts_tasks.append((slide_num, narration, temp_dir, lang))

    # ── Step 3: Generate TTS in parallel ─────────────────────────────────────
    print(f"\n[STEP 3a/3] Generating TTS for {len(tts_tasks)} slides in parallel (workers={TTS_WORKERS})...")
    tts_results = {}
    if tts_tasks:
        with concurrent.futures.ThreadPoolExecutor(max_workers=TTS_WORKERS) as executor:
            for slide_num, audio_path in executor.map(generate_tts_for_slide, tts_tasks):
                tts_results[slide_num] = audio_path

    # ── Step 3b: Stitch video clips ───────────────────────────────────────────
    print(f"\n[STEP 3b/3] Stitching video...")
    clips = []
    temp_audio_files = []

    for i in range(total):
        slide_num = i + 1

        # Determine audio path
        if slide_num in embedded_audio:
            audio_path = embedded_audio[slide_num]
        elif slide_num in tts_results and tts_results[slide_num]:
            audio_path = tts_results[slide_num]
            temp_audio_files.append(audio_path)
        else:
            # Fallback: 3s silent placeholder
            audio_path = None

        img_path = image_paths.get(slide_num)
        if not img_path or not os.path.exists(img_path):
            print(f"  [WARN] No image for slide {slide_num}, skipping")
            continue

        try:
            if audio_path and os.path.exists(audio_path):
                audio_clip = AudioFileClip(audio_path)
                duration   = audio_clip.duration + 0.3
                img_clip   = ImageClip(img_path).set_duration(duration)
                video_clip = img_clip.set_audio(audio_clip)
            else:
                img_clip   = ImageClip(img_path).set_duration(3.0)
                video_clip = img_clip
            clips.append(video_clip)
            print(f"  [CLIP] Slide {slide_num}/{total} clipped")
        except Exception as e:
            print(f"  [ERR] Slide {slide_num} clip failed: {e}")

    if not clips:
        print("[ERROR] No clips were generated.")
        sys.exit(1)

    print(f"\n[INFO] Stitching {len(clips)} clips → {output_mp4}")
    final_video = concatenate_videoclips(clips, method="compose")
    final_video.write_videofile(
        output_mp4,
        fps=12,
        preset="ultrafast",
        codec="libx264",
        audio_codec="aac",
        logger=None       # suppress verbose moviepy progress bars
    )
    final_video.close()
    for c in clips:
        c.close()

    elapsed = round(time.time() - t0, 1)
    print(f"\n[OK] ✅ Video saved → {output_mp4}  (took {elapsed}s)")

    # Cleanup temp files
    for f in temp_audio_files:
        try:
            os.remove(f)
        except OSError:
            pass
    try:
        shutil.rmtree(temp_dir)
        print(f"[CLEANUP] Removed temp dir")
    except Exception as e:
        print(f"[CLEANUP WARN] {e}")


# ─── Entry Point ──────────────────────────────────────────────────────────────

if __name__ == "__main__":
    if len(sys.argv) < 3:
        print("Usage: python convert_ppt_to_video.py <input.pptx> <output.mp4> [lang]")
        sys.exit(1)

    lang_code = sys.argv[3] if len(sys.argv) > 3 else "en"

    create_video_from_ppt(
        os.path.abspath(sys.argv[1]),
        os.path.abspath(sys.argv[2]),
        lang_code
    )
