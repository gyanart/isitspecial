"""
Audio generation for Victorinox Swiss Army Knife:
1) Bilingual 45s article Audio Verdict MP3s (en-US-AndrewMultilingualNeural @ -2% / -2Hz, hi-IN-SwaraNeural)
2) 12-scene 3D Master Video voiceovers (en-US-AndrewMultilingualNeural @ -2% / -2Hz)
3) 6-segment 3D Short Video voiceovers (en-US-AndrewMultilingualNeural @ +1% / -2Hz)
Prints exact frame counts @ 30fps using mutagen so Remotion scenes are frame-locked.
"""
import asyncio
import json
import math
import os
import edge_tts
from mutagen.mp3 import MP3

FPS = 30
PAD_SEC = 0.25

ARTICLE_VERDICTS = {
    "en": (
        "Is a forty-two dollar Victorinox Swiss Army Knife actually special, "
        "or just tourist nostalgia? Here is the verdict. Victorinox is an "
        "untouchable feat of pocket metallurgy. Heat treated from proprietary "
        "chromium molybdenum steel, its main blade hits fifty-six Rockwell "
        "hardness while its backsprings and drivers are differentially tempered "
        "to flex without snapping. With zero fragile locks to jam and a forty-year "
        "lifespan, it costs less than half a cent per use. "
        "Final score: 9.5 out of 10. Modern Masterpiece."
    ),
    "hi": (
        "क्या तीन हजार आठ सौ रुपये का विक्टोरिनॉक्स स्विस आर्मी नाइफ सचमुच खास है "
        "या सिर्फ टूरिस्ट शोपीस? यहाँ है हमारा निष्पक्ष फैसला। विक्टोरिनॉक्स जेब में "
        "आने वाली इंजीनियरिंग का बेजोड़ चमत्कार है। इसके खास स्टेनलेस स्टील ब्लेड को "
        "छप्पन रॉकवेल कठोरता पर और स्प्रिंग को अलग तापमान पर तैयार किया जाता है ताकि "
        "ये दशकों तक बिना टूटे काम करें। इसमें कोई नाजुक लॉक नहीं है जो धूल से जाम हो। "
        "फाइनल स्कोर: दस में से 9.5। आधुनिक मास्टरपीस।"
    ),
}

MASTER_SCENES = [
    ("victorinox_scene01_in.mp3", "Walk into any modern everyday carry forum, and you will find enthusiasts flaunting two hundred and fifty dollar titanium folding knives with ceramic bearings. Yet sitting in the pocket of astronauts and engineers is a forty-two dollar red icon conceived in eighteen ninety-one: the Victorinox Swiss Army Knife."),
    ("victorinox_scene02_in.mp3", "In eighteen ninety-one, Swiss master cutler Karl Elsener in Ibach realized Swiss soldiers needed a compact tool built in Switzerland rather than Germany. He engineered a compact folding chassis uniting blade, screwdriver, can opener, and reamer around a single shared spring."),
    ("victorinox_scene03_in.mp3", "Over five hundred million Victorinox pocket knives have been crafted since those early workshops. Today, the classic red Swiss Army Knife sits permanently in New York's Museum of Modern Art and has flown aboard NASA space shuttle missions."),
    ("victorinox_scene04_in.mp3", "Most cheap hardware store multi-tools fail quickly because every tool is stamped from one soft sheet of generic steel. Put torque on the screwdriver, and the tip twists; cut hardwood, and the edge rolls over immediately."),
    ("victorinox_scene05_in.mp3", "Victorinox solves this through differential metallurgy using proprietary martensitic stainless steel alloyed with carbon, chromium, molybdenum, and vanadium. Instead of one uniform hardness, each component is heat-treated for its exact mechanical role."),
    ("victorinox_scene06_in.mp3", "The main drop-point blade is tempered to fifty-six Rockwell C, balancing crisp edge retention with toughness so it never shatters under lateral load. Meanwhile, the screwdrivers sit at forty-nine Rockwell to absorb twisting shock without snapping."),
    ("victorinox_scene07_in.mp3", "Look at the open spine, and you discover Karl Elsener's slip-joint kinematics. There are no fragile liner locks, coil springs, or sliding buttons to clog with pocket lint—just full-length steel backsprings applying continuous cam torque."),
    ("victorinox_scene08_in.mp3", "Solid brass rivets peened through one-point-two millimeter aluminum alloy liners bind the entire ninety-seven gram chassis together. There is zero galvanic corrosion, and rinsing under warm water restores factory snap in seconds."),
    ("victorinox_scene09_in.mp3", "Inside a pocket footprint just ninety-one millimeters long, the Huntsman packs fifteen genuine tools: two razor blades, double-cut wood saw, spring-tensioned scissors, bottle and can openers, corkscrew, tweezers, and toothpick."),
    ("victorinox_scene10_in.mp3", "Still, we keep it honest. The non-locking blade is never meant for heavy prying, glossy Cellidor scales scuff easily against house keys, and airport carry-on rules strictly forbid blades in cabin luggage."),
    ("victorinox_scene11_in.mp3", "Compare the economics over twenty years. Cheap eighteen-dollar multi-tools strip rivets and rust out every two years. A single forty-two dollar Victorinox outlasts twenty disposable replacements—costing less than half a cent per task."),
    ("victorinox_scene12_in.mp3", "With differential Swiss steel, zero-failure slip-joint springs, and a legendary lifetime service guarantee, the Victorinox Huntsman earns an authoritative nine point five out of ten. A true Modern Masterpiece."),
]

SHORT_SEGMENTS = [
    ("victorinox_short01_in.mp3", "Can a forty-two dollar Swiss pocket knife from eighteen ninety-one beat a two hundred fifty dollar titanium knife?"),
    ("victorinox_short02_in.mp3", "Created by Karl Elsener in Ibach, Switzerland, five hundred million have been sold—earning spots in MoMA and NASA missions."),
    ("victorinox_short03_in.mp3", "The secret is differential metallurgy: blades hit fifty-six Rockwell hardness, while screwdrivers stay forty-nine Rockwell to absorb torque."),
    ("victorinox_short04_in.mp3", "No fragile locks to jam with lint. Slip-joint springs, brass rivets, and aluminum liners pack fifteen tools into ninety-seven grams."),
    ("victorinox_short05_in.mp3", "Over forty years, it outlasts twenty disposable tools—under half a cent per task."),
    ("victorinox_short06_in.mp3", "Zero planned obsolescence. Final score: nine point five out of ten. Full teardown at isitspecial dot com."),
]


async def synth(text: str, voice: str, rate: str, out_path: str, pitch: str = "+0Hz"):
    for attempt in range(1, 6):
        try:
            comm = edge_tts.Communicate(text, voice, rate=rate, pitch=pitch)
            await comm.save(out_path)
            break
        except Exception as err:
            if attempt == 5:
                raise
            print(f"Retry {attempt}/4 for {out_path} after {err}")
            await asyncio.sleep(2.0 * attempt)
    await asyncio.sleep(0.35)
    dur = MP3(out_path).info.length
    frames = math.ceil((dur + PAD_SEC) * FPS)
    return dur, frames


async def main():
    os.makedirs("public/audio", exist_ok=True)
    os.makedirs("public/audio/victorinox", exist_ok=True)
    os.makedirs("public/audio/victorinox_short", exist_ok=True)

    # 1. Article Verdicts
    en_path = "public/audio/victorinox-swiss-army-knife-verdict-en.mp3"
    hi_path = "public/audio/victorinox-swiss-army-knife-verdict-hi.mp3"
    d_en, _ = await synth(ARTICLE_VERDICTS["en"], "en-US-AndrewMultilingualNeural", "-2%", en_path, "-2Hz")
    d_hi, _ = await synth(ARTICLE_VERDICTS["hi"], "hi-IN-SwaraNeural", "+0%", hi_path, "+0Hz")
    print(f"Article Verdicts: EN={d_en:.2f}s, HI={d_hi:.2f}s")

    # 2. Master Video 12 Scenes
    master_meta = []
    total_master = 0
    for fname, text in MASTER_SCENES:
        out = os.path.join("public/audio/victorinox", fname)
        dur, frames = await synth(text, "en-US-AndrewMultilingualNeural", "-2%", out, "-2Hz")
        total_master += frames
        master_meta.append({"file": f"audio/victorinox/{fname}", "dur": round(dur, 2), "frames": frames})
        print(f"Master {fname}: {dur:.2f}s -> {frames} frames")

    # 3. Short Video 6 Segments (< 60s strictly!)
    short_meta = []
    total_short = 0
    for fname, text in SHORT_SEGMENTS:
        out = os.path.join("public/audio/victorinox_short", fname)
        dur, frames = await synth(text, "en-US-AndrewMultilingualNeural", "+1%", out, "-2Hz")
        total_short += frames
        short_meta.append({"file": f"audio/victorinox_short/{fname}", "dur": round(dur, 2), "frames": frames})
        print(f"Short {fname}: {dur:.2f}s -> {frames} frames")

    summary = {
        "master_total_frames": total_master,
        "master_total_sec": round(total_master / FPS, 2),
        "short_total_frames": total_short,
        "short_total_sec": round(total_short / FPS, 2),
        "master_scenes": master_meta,
        "short_segments": short_meta,
    }
    with open("scripts/victorinox_audio_timings.json", "w", encoding="utf-8") as f:
        json.dump(summary, f, indent=2)
    print("SUMMARY:", json.dumps(summary))


if __name__ == "__main__":
    asyncio.run(main())
