"""
Audio generation for Sony MDR-7506 Professional Studio Monitor Headphones:
1) Bilingual ~45s article Audio Verdict MP3s (en-US-AndrewMultilingualNeural @ -2% / -2Hz, hi-IN-SwaraNeural)
2) 12-scene 3D Master Video voiceovers (en-US-AndrewMultilingualNeural @ -2% / -2Hz)
3) 6-segment 3D Short Video voiceovers (en-US-AndrewMultilingualNeural @ +1% / -2Hz, total strictly < 60.0s)
Outputs exact frame counts @ 30fps using mutagen so Remotion scenes are frame-locked.
"""
import asyncio
import json
import math
import os
import socket
import edge_tts
from mutagen.mp3 import MP3

# Force IPv4 DNS resolution to eliminate 20-second Windows IPv6 connect timeouts
_orig_getaddrinfo = socket.getaddrinfo
def _ipv4_getaddrinfo(host, port, family=0, type=0, proto=0, flags=0):
    return _orig_getaddrinfo(host, port, socket.AF_INET, type, proto, flags)
socket.getaddrinfo = _ipv4_getaddrinfo

FPS = 30
PAD_SEC = 0.25

ARTICLE_VERDICTS = {
    "en": (
        "Is the ninety-nine dollar Sony MDR seventy-five oh six studio headphone actually special, "
        "or do five-hundred-dollar wireless noise-canceling headphones make it obsolete? "
        "Here is our verdict. Launched in nineteen ninety-one, the MDR seventy-five oh six is an enduring masterpiece of serviceable acoustic design. "
        "Its forty-millimeter PET dome driver and neodymium magnet reveal vocal flaws instantly, with zero batteries, zero Bluetooth chips, and zero glue holding the earcups shut. "
        "Watch out for flaking stock earpads and a bright upper midrange. Swap on velour pads, and it lasts decades. "
        "Final score: nine point three out of ten. True Gem."
    ),
    "hi": (
        "क्या नौ हजार रुपये का सोनी एमडीआर सात सौ पचास-छह स्टूडियो हेडफोन सचमुच खास है, "
        "या पचास हजार रुपये के वायरलेस नॉइज-कैंसलिंग हेडफोन इसे पुराना बना चुके हैं? यहाँ है हमारा निष्पक्ष फैसला। "
        "1991 में लॉन्च हुआ यह हेडफोन मरम्मत और ध्वनि सटीकता का बेजोड़ उदाहरण है। इसका चालीस मिलीमीटर का नियोडिमियम ड्राइवर बिना किसी बैटरी, ब्लूटूथ चिप या गोंद के दशकों तक चलता है। "
        "बस इसके स्टॉक लेदरेट पैड्स एक-दो साल में छिल सकते हैं, जिन्हें बदलना बेहद आसान है। "
        "फाइनल स्कोर: दस में से 9.3। सच्चा नगीना।"
    ),
}

MASTER_SCENES = [
    (
        "sony_mdr_scene01_in.mp3",
        "Every year, tech influencers hype four-hundred to five-hundred-and-fifty-dollar wireless headphones packed with noise-canceling processors, spatial gyroscopes, and sealed lithium batteries. Yet inside nearly every radio booth, film set, and mastering studio from London to Los Angeles sits a ninety-nine-dollar wired icon unchanged since nineteen ninety-one: the Sony MDR seventy-five oh six.",
    ),
    (
        "sony_mdr_scene02_in.mp3",
        "To understand why engineers still reach for a thirty-five-year-old design, trace its lineage back to nineteen eighty-five with Sony's MDR V-six, before Sony's Professional Audio division refined it in nineteen ninety-one into the studio-standard seventy-five oh six, complete with that unmistakable blue studio monitor badge.",
    ),
    (
        "sony_mdr_scene03_in.mp3",
        "Walk behind the glass at major public broadcasters, voiceover booths, and location sound carts, and you see the exact same silhouette hanging from boom hooks. At roughly two hundred and thirty grams without its cord, it folds compactly into a palm-sized bundle inside any field kit.",
    ),
    (
        "sony_mdr_scene04_in.mp3",
        "Now compare that longevity against modern flagship wireless headphones. Consumers spend five hundred dollars on sealed aluminum and plastic shells glued around non-standard lithium-ion cells. After roughly five hundred charge cycles, battery chemistry degrades, turning luxury audio gear into silent electronic waste.",
    ),
    (
        "sony_mdr_scene05_in.mp3",
        "Inside each elliptical earcup, Sony replaces software gimmicks with pure electromechanical precision. A forty-millimeter dynamic dome driver pairs a stiff polyethylene terephthalate diaphragm with a high-energy neodymium magnet, delivering one hundred and six decibels per milliwatt across ten hertz to twenty kilohertz.",
    ),
    (
        "sony_mdr_scene06_in.mp3",
        "At sixty-three ohms in its classic studio rating, that lightweight PET diaphragm tracks vocal transients with ruthless speed. Unlike consumer headphones tuned with bloated sub-bass, the seventy-five oh six emphasizes the three-to-five kilohertz presence band, exposing microphone pops, edits, and sibilance immediately.",
    ),
    (
        "sony_mdr_scene07_in.mp3",
        "Every mechanical stress point is built for studio punishment. Stamped spring steel reinforces the headband arch, pinned aluminum gimbal yokes pivot smoothly, and a heavy three-meter coiled oxygen-free copper cable terminates in a gold-plated mini jack with a screw-on quarter-inch brass adapter.",
    ),
    (
        "sony_mdr_scene08_in.mp3",
        "Best of all, there is virtually zero planned obsolescence inside the housing. Remove the earpad and four exposed Phillips screws grant direct access to the baffle plate, solder tabs, and driver capsule. Replacement drivers, hinges, and yokes remain widely stocked decades after launch.",
    ),
    (
        "sony_mdr_scene09_in.mp3",
        "Still, an honest teardown must call out three real flaws. First, the stock black polyurethane earpads begin peeling dark flakes onto your ears after twelve to eighteen months of sweat. Second, that three-meter coiled cord is permanently soldered in, not detachable. And third, the upper midrange brightness can fatigue casual listeners.",
    ),
    (
        "sony_mdr_scene10_in.mp3",
        "Thankfully, studio veterans solved the pad issue years ago: a fifteen-dollar pair of plush velour replacement earpads stretches straight over the lip in sixty seconds, eliminating flaking forever while softening treble fatigue. If you strictly require a detachable cable, consider the Audio-Technica M-forty-x instead.",
    ),
    (
        "sony_mdr_scene11_in.mp3",
        "Run the twenty-five-year cost-per-use math. Replacing four-hundred-and-fifty-dollar wireless headphones every three years as sealed batteries die costs nearly four thousand dollars over a quarter century. One ninety-nine-dollar Sony MDR seventy-five oh six plus occasional replacement pads delivers decades of listening for under two cents per session.",
    ),
    (
        "sony_mdr_scene12_in.mp3",
        "True utility outlives firmware updates every time. With forty-millimeter neodymium precision, screw-mounted repairability, and zero batteries to rot in a drawer, the Sony MDR seventy-five oh six earns nine point three out of ten on The Special Index. An indisputable True Gem.",
    ),
]

SHORT_SEGMENTS = [
    (
        "sony_mdr_short01_in.mp3",
        "Why do Grammy studios still choose a ninety-nine-dollar headphone from nineteen ninety-one over five-hundred-dollar wireless gear?",
    ),
    (
        "sony_mdr_short02_in.mp3",
        "This is the Sony MDR seventy-five oh six: two hundred and thirty grams, folding steel hinges, and zero batteries inside.",
    ),
    (
        "sony_mdr_short03_in.mp3",
        "Its forty-millimeter PET diaphragm and neodymium magnet reveal vocal errors instantly across ten hertz to twenty kilohertz.",
    ),
    (
        "sony_mdr_short04_in.mp3",
        "No glued plastic shells: four simple Phillips screws open the entire earcup for lifetime driver and hinge repairs.",
    ),
    (
        "sony_mdr_short05_in.mp3",
        "Stock pleather pads flake over time, so swap on velour pads—and outlast wireless headphones for under two cents a session.",
    ),
    (
        "sony_mdr_short06_in.mp3",
        "Nine point three out of ten. True Gem. Read the full teardown at isitspecial dot com.",
    ),
]


async def synth(text: str, voice: str, rate: str, out_path: str, pitch: str = "+0Hz"):
    if os.path.exists(out_path) and os.path.getsize(out_path) > 10000:
        dur = MP3(out_path).info.length
        frames = math.ceil((dur + PAD_SEC) * FPS)
        return dur, frames
    tmp_path = out_path + ".tmp"
    for attempt in range(1, 9):
        try:
            if os.path.exists(tmp_path):
                os.remove(tmp_path)
            comm = edge_tts.Communicate(text, voice, rate=rate, pitch=pitch)
            await asyncio.wait_for(comm.save(tmp_path), timeout=55.0)
            if os.path.getsize(tmp_path) < 5000:
                raise RuntimeError("Generated MP3 too small")
            os.replace(tmp_path, out_path)
            break
        except Exception as err:
            if os.path.exists(tmp_path):
                os.remove(tmp_path)
            if attempt == 8:
                raise
            print(f"Retry {attempt}/7 for {out_path} after {repr(err)}", flush=True)
            await asyncio.sleep(min(8.0, 1.5 * attempt))
    await asyncio.sleep(1.0)
    dur = MP3(out_path).info.length
    frames = math.ceil((dur + PAD_SEC) * FPS)
    return dur, frames


async def main():
    os.makedirs("public/audio", exist_ok=True)
    os.makedirs("public/audio/sony_mdr", exist_ok=True)
    os.makedirs("public/audio/sony_mdr_short", exist_ok=True)

    # 1. Article Verdicts
    en_path = "public/audio/sony-mdr-7506-headphones-verdict-en.mp3"
    hi_path = "public/audio/sony-mdr-7506-headphones-verdict-hi.mp3"
    d_en, _ = await synth(ARTICLE_VERDICTS["en"], "en-US-AndrewMultilingualNeural", "-2%", en_path, "-2Hz")
    d_hi, _ = await synth(ARTICLE_VERDICTS["hi"], "hi-IN-SwaraNeural", "+0%", hi_path, "+0Hz")
    print(f"Article Verdicts: EN={d_en:.2f}s, HI={d_hi:.2f}s")

    # 2. Master Video 12 Scenes
    master_meta = []
    total_master = 0
    for fname, text in MASTER_SCENES:
        out = os.path.join("public/audio/sony_mdr", fname)
        dur, frames = await synth(text, "en-US-AndrewMultilingualNeural", "-2%", out, "-2Hz")
        total_master += frames
        master_meta.append({"file": f"audio/sony_mdr/{fname}", "dur": round(dur, 2), "frames": frames})
        print(f"Master {fname}: {dur:.2f}s -> {frames} frames")

    # 3. Short Video 6 Segments (< 60s strictly!)
    short_meta = []
    total_short = 0
    for fname, text in SHORT_SEGMENTS:
        out = os.path.join("public/audio/sony_mdr_short", fname)
        dur, frames = await synth(text, "en-US-AndrewMultilingualNeural", "+1%", out, "-2Hz")
        total_short += frames
        short_meta.append({"file": f"audio/sony_mdr_short/{fname}", "dur": round(dur, 2), "frames": frames})
        print(f"Short {fname}: {dur:.2f}s -> {frames} frames")

    summary = {
        "master_total_frames": total_master,
        "master_total_sec": round(total_master / FPS, 2),
        "short_total_frames": total_short,
        "short_total_sec": round(total_short / FPS, 2),
        "master_scenes": master_meta,
        "short_segments": short_meta,
    }
    with open("scripts/sony_mdr_audio_timings.json", "w", encoding="utf-8") as f:
        json.dump(summary, f, indent=2)
    print("SUMMARY:", json.dumps(summary))


if __name__ == "__main__":
    asyncio.run(main())
