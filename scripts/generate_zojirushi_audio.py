"""
Audio generation for Zojirushi Stainless Vacuum Mug (SM-KHE48 / SM-ZA48):
1) Bilingual 45s article Audio Verdict MP3s (en-US-AndrewMultilingualNeural @ -2% / -2Hz, hi-IN-SwaraNeural)
2) 12-scene 3D Master Video voiceovers (en-US-AndrewMultilingualNeural @ -2% / -2Hz)
3) 6-segment 3D Short Video voiceovers (en-US-AndrewMultilingualNeural @ +1% / -2Hz)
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
        "Is a thirty-five dollar Zojirushi stainless vacuum mug actually special, "
        "or should you buy a one hundred and fifty dollar smart heated mug or viral tumbler? "
        "Here is the verdict. Zojirushi is a quiet masterpiece of thermal physics. "
        "By shrinking its vacuum wall gap to a single millimeter and wrapping the inner vessel "
        "in heat-reflecting copper foil, it holds coffee piping hot for six hours with zero batteries, "
        "zero apps, and zero charging coasters to fail. Watch out for older nonstick interiors and multi-part "
        "gaskets, and pick the uncoated SlickSteel model. Over twenty years, it costs pennies a week. "
        "Final score: 9.4 out of 10. True Gem."
    ),
    "hi": (
        "क्या तीन हजार दो सौ रुपये का ज़ोजिरुशी वैक्यूम मग सचमुच खास है, "
        "या चौदह हजार रुपये का बैटरी वाला स्मार्ट मग बेहतर विकल्प है? यहाँ है हमारा निष्पक्ष फैसला। "
        "ज़ोजिरुशी थर्मल फिजिक्स का एक शांत मास्टरपीस है। इसकी दोहरी स्टील दीवारों के बीच सिर्फ "
        "एक मिलीमीटर का वैक्यूम गैप और अंदरूनी कॉपर फॉयल की परत बिना किसी बैटरी या चार्जर के "
        "छह घंटे तक कॉफी को गर्म रखती है। बस बिना कोटिंग वाला स्लिक-स्टील मॉडल चुनें। "
        "फाइनल स्कोर: दस में से 9.4। सच्चा नगीना।"
    ),
}

MASTER_SCENES = [
    (
        "zojirushi_scene01_in.mp3",
        "Every winter, tech blogs hype one hundred and fifty dollar app-controlled smart mugs equipped with lithium-ion batteries and glowing LED coasters, while social feeds obsess over oversized pastel tumblers that spill the second they tip sideways. Yet sitting quietly on commuter trains from Tokyo to New York is a thirty-five dollar cylinder with zero electronics: the Zojirushi stainless vacuum mug.",
    ),
    (
        "zojirushi_scene02_in.mp3",
        "To understand why Zojirushi outperforms gadgets costing four times as much, travel back to Osaka, Japan, in nineteen eighteen. Brothers Ginzaburo and Kinzaburo Ichikawa founded a workshop dedicated to precision glass vacuum flasks, embossing each bottle with a tiny elephant emblem meant to symbolize unshakable strength.",
    ),
    (
        "zojirushi_scene03_in.mp3",
        "Over a century later, that glass vacuum obsession evolved into precision hydro-formed metalwork. While most budget insulated tumblers trap heat with chunky foam or millimeter-thick double walls that feel bulky in hand, Zojirushi engineered its sixteen-ounce frame down to a remarkably slim two hundred and fifty grams.",
    ),
    (
        "zojirushi_scene04_in.mp3",
        "Compare that engineering against modern heated alternatives. Electronic smart mugs seal a proprietary two-cell lithium battery behind fragile ribbon cables. After five hundred daily charge cycles, chemical aging kills run time, turning a one hundred and fifty dollar mug into countertop e-waste within two years.",
    ),
    (
        "zojirushi_scene05_in.mp3",
        "Zojirushi refuses every battery and wireless chip, relying instead on textbook thermodynamics. Between its inner and outer eighteen-eight stainless steel shells sits an evacuated vacuum chamber thinned down to just one millimeter, nearly eliminating both conductive and convective heat loss.",
    ),
    (
        "zojirushi_scene06_in.mp3",
        "Even in a hard vacuum, hot liquids still shed warmth silently as invisible infrared thermal radiation. Look closely inside the wall cavity of a Zojirushi cutaway, and you discover their decisive second barrier: an ultra-thin sheet of copper or aluminum foil wrapped tightly around the inner stainless cylinder.",
    ),
    (
        "zojirushi_scene07_in.mp3",
        "That gleaming metallic foil acts as an internal infrared mirror. Thermal rays radiating outward strike the copper foil and bounce straight back into your morning pour. Testing under laboratory standard starting temperatures keeps liquids near one hundred and fifty-four degrees Fahrenheit—or sixty-eight Celsius—even six hours later.",
    ),
    (
        "zojirushi_scene08_in.mp3",
        "Open the stainless mouth, and another material detail separates genuine models. While entry-level lined versions spray a slick polymer coating inside, Zojirushi's SlickSteel series mirror-electropolishes raw stainless steel down to microscopic smoothness, resisting coffee tannins and odors without plastic coatings to flake.",
    ),
    (
        "zojirushi_scene09_in.mp3",
        "On the lid, spring tension and food-grade silicone engineering solve the commuting leak problem permanently. A two-stage flip-release vents condensed steam safely before opening, while a mechanical safety switch locks the latch bone-dry inside a laptop backpack alongside cameras and notebooks.",
    ),
    (
        "zojirushi_scene10_in.mp3",
        "Still, let us be unvarnished about two real compromises. Multi-part flip lids hide tight silicone gaskets that demand monthly disassembly and deep cleaning, though Zojirushi's newer seamless-lid models fuse seal and cap into one piece. And remember: older grey nonstick variants eventually scratch if scrubbed with steel wool.",
    ),
    (
        "zojirushi_scene11_in.mp3",
        "Now run the honest twenty-year math. An electronic smart mug needs coaster power and expensive battery teardowns every few years. One thirty-five dollar Zojirushi vacuum flask—paired with an occasional five-dollar silicone gasket—delivers thousands of piping-hot mornings for roughly one cent per commute.",
    ),
    (
        "zojirushi_scene12_in.mp3",
        "Pure physics beats planned obsolescence every single time. Combining a one-millimeter vacuum shield, radiant copper foil, leakproof mechanics, and zero fragile batteries, the Zojirushi SlickSteel Stainless Mug earns a decisive nine point four out of ten. An undeniable True Gem.",
    ),
]

SHORT_SEGMENTS = [
    (
        "zojirushi_short01_in.mp3",
        "Can a thirty-five dollar Japanese vacuum mug destroy a one hundred and fifty dollar smart heated mug?",
    ),
    (
        "zojirushi_short02_in.mp3",
        "Founded in Osaka in nineteen eighteen, Zojirushi shrank its stainless vacuum layer down to a razor-thin one millimeter, weighing just two hundred and fifty grams.",
    ),
    (
        "zojirushi_short03_in.mp3",
        "Inside that airless wall hides a microscopic sheet of copper foil, reflecting invisible infrared heat straight back into your coffee for six full hours.",
    ),
    (
        "zojirushi_short04_in.mp3",
        "Electropolished SlickSteel resists stubborn odors with zero batteries, while a locking silicone flip-lid seals bone-dry inside any backpack.",
    ),
    (
        "zojirushi_short05_in.mp3",
        "Electronic smart mugs die as e-waste in two years. One Zojirushi lasts decades for under a penny per brew.",
    ),
    (
        "zojirushi_short06_in.mp3",
        "Final score: nine point four out of ten. True Gem. Read the full teardown at isitspecial dot com.",
    ),
]


async def synth(text: str, voice: str, rate: str, out_path: str, pitch: str = "+0Hz"):
    if os.path.exists(out_path) and os.path.getsize(out_path) > 10000:
        dur = MP3(out_path).info.length
        frames = math.ceil((dur + PAD_SEC) * FPS)
        return dur, frames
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
    os.makedirs("public/audio/zojirushi", exist_ok=True)
    os.makedirs("public/audio/zojirushi_short", exist_ok=True)

    # 1. Article Verdicts
    en_path = "public/audio/zojirushi-vacuum-mug-verdict-en.mp3"
    hi_path = "public/audio/zojirushi-vacuum-mug-verdict-hi.mp3"
    d_en, _ = await synth(ARTICLE_VERDICTS["en"], "en-US-AndrewMultilingualNeural", "-2%", en_path, "-2Hz")
    d_hi, _ = await synth(ARTICLE_VERDICTS["hi"], "hi-IN-SwaraNeural", "+0%", hi_path, "+0Hz")
    print(f"Article Verdicts: EN={d_en:.2f}s, HI={d_hi:.2f}s")

    # 2. Master Video 12 Scenes
    master_meta = []
    total_master = 0
    for fname, text in MASTER_SCENES:
        out = os.path.join("public/audio/zojirushi", fname)
        dur, frames = await synth(text, "en-US-AndrewMultilingualNeural", "-2%", out, "-2Hz")
        total_master += frames
        master_meta.append({"file": f"audio/zojirushi/{fname}", "dur": round(dur, 2), "frames": frames})
        print(f"Master {fname}: {dur:.2f}s -> {frames} frames")

    # 3. Short Video 6 Segments (< 60s strictly!)
    short_meta = []
    total_short = 0
    for fname, text in SHORT_SEGMENTS:
        out = os.path.join("public/audio/zojirushi_short", fname)
        dur, frames = await synth(text, "en-US-AndrewMultilingualNeural", "+1%", out, "-2Hz")
        total_short += frames
        short_meta.append({"file": f"audio/zojirushi_short/{fname}", "dur": round(dur, 2), "frames": frames})
        print(f"Short {fname}: {dur:.2f}s -> {frames} frames")

    summary = {
        "master_total_frames": total_master,
        "master_total_sec": round(total_master / FPS, 2),
        "short_total_frames": total_short,
        "short_total_sec": round(total_short / FPS, 2),
        "master_scenes": master_meta,
        "short_segments": short_meta,
    }
    with open("scripts/zojirushi_audio_timings.json", "w", encoding="utf-8") as f:
        json.dump(summary, f, indent=2)
    print("SUMMARY:", json.dumps(summary))


if __name__ == "__main__":
    asyncio.run(main())
