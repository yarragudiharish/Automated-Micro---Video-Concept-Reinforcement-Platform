import asyncio
import edge_tts

async def test_tts():
    text = "नमस्ते, यह एक परीक्षण है।"
    voice = "hi-IN-SwaraNeural"
    communicate = edge_tts.Communicate(text, voice)
    await communicate.save("test_hindi.mp3")
    print("Done generating test_hindi.mp3 with hi-IN-SwaraNeural")

asyncio.run(test_tts())
