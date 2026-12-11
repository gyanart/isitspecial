"""
Automated YouTube Data API v3 Uploader & Article Embedder for isitspecial.com.

Uploads a rendered video + custom thumbnail + title + description + tags + category
to your YouTube channel, then automatically embeds the returned 11-char video ID into:
  - src/content/blog/<slug>.mdx
  - src/content/blog/hi/<slug>.mdx
  - youtube/<package>.md & YOUTUBE_UPLOADS.md

Setup (one-time):
  1. Create an OAuth 2.0 Desktop App client in Google Cloud Console (YouTube Data API v3 enabled).
  2. Save the downloaded JSON as `client_secret.json` in the repo root (gitignored).
  3. Run:
     python scripts/upload_youtube.py --slug victorinox-swiss-army-knife --video public/videos/victorinox_master_video_1080p.mp4 --thumbnail public/images/victorinox-youtube-thumbnail-beat.jpg --package youtube/06_victorinox_swiss_army_knife.md --privacy unlisted
"""

import argparse
import os
import re
import sys
from pathlib import Path

from google.auth.transport.requests import Request
from google.oauth2.credentials import Credentials
from google_auth_oauthlib.flow import InstalledAppFlow
from googleapiclient.discovery import build
from googleapiclient.http import MediaFileUpload

SCOPES = [
    "https://www.googleapis.com/auth/youtube.upload",
    "https://www.googleapis.com/auth/youtube",
]

ROOT = Path(__file__).resolve().parent.parent
CLIENT_SECRET = ROOT / "client_secret.json"
TOKEN_FILE = ROOT / "youtube_token.json"


def get_youtube_service():
    creds = None
    if TOKEN_FILE.exists():
        creds = Credentials.from_authorized_user_file(str(TOKEN_FILE), SCOPES)
    if not creds or not creds.valid:
        if creds and creds.expired and creds.refresh_token:
            creds.refresh(Request())
        else:
            if not CLIENT_SECRET.exists():
                raise FileNotFoundError(
                    f"Missing {CLIENT_SECRET}. Download your OAuth Desktop client JSON "
                    "from Google Cloud Console (YouTube Data API v3) and save it there."
                )
            flow = InstalledAppFlow.from_client_secrets_file(str(CLIENT_SECRET), SCOPES)
            creds = flow.run_local_server(port=0)
        TOKEN_FILE.write_text(creds.to_json(), encoding="utf-8")
    return build("youtube", "v3", credentials=creds)


def parse_package(pkg_path: Path) -> dict:
    text = pkg_path.read_text(encoding="utf-8")

    # Title: first Option 1 backticked line under Title Options
    title_m = re.search(
        r"Option 1[^\n]*\n\s*`([^`]+)`", text, flags=re.IGNORECASE
    )
    title = title_m.group(1).strip() if title_m else pkg_path.stem

    # Description: first ```text ... ``` block under Video Description
    desc_m = re.search(
        r"### 📝 Video Description[^\n]*\n```text\n([\s\S]*?)```", text
    )
    description = desc_m.group(1).strip() if desc_m else ""

    # Tags: ```text ... ``` block under YouTube Search Tags
    tags_m = re.search(
        r"### 🏷️ YouTube Search Tags[^\n]*\n```text\n([\s\S]*?)```", text
    )
    tags = (
        [t.strip() for t in tags_m.group(1).split(",") if t.strip()]
        if tags_m
        else []
    )

    return {"title": title[:100], "description": description, "tags": tags}


def embed_youtube_id(slug: str, video_id: str, title: str):
    en_path = ROOT / "src" / "content" / "blog" / f"{slug}.mdx"
    hi_path = ROOT / "src" / "content" / "blog" / "hi" / f"{slug}.mdx"

    for mdx_path, is_hi in [(en_path, False), (hi_path, True)]:
        if not mdx_path.exists():
            continue
        content = mdx_path.read_text(encoding="utf-8")

        if "youtubeId:" not in content:
            content = re.sub(
                r"(translationSlug:\s*\"[^\"]+\")",
                rf'\1\nyoutubeId: "{video_id}"',
                content,
                count=1,
            )
        else:
            content = re.sub(
                r'youtubeId:\s*"[^"]*"', f'youtubeId: "{video_id}"', content
            )

        if "<YouTubeEmbed" in content:
            # Replace localPreviewSrc with live id prop
            content = re.sub(
                r'localPreviewSrc="[^"]*"\s*\n\s*', "", content
            )
            if not re.search(r'<YouTubeEmbed[^>]*\bid="', content):
                content = content.replace(
                    "<YouTubeEmbed ", f'<YouTubeEmbed \n  id="{video_id}" ', 1
                )
        else:
            comp_import = (
                "../../../components/YouTubeEmbed.astro"
                if is_hi
                else "../../components/YouTubeEmbed.astro"
            )
            if "YouTubeEmbed" not in content:
                content = re.sub(
                    r"(import AudioVerdictPlayer[^\n]+\n)",
                    rf"\1import YouTubeEmbed from '{comp_import}';\n",
                    content,
                    count=1,
                )
            embed_block = (
                f'\n\n<YouTubeEmbed \n  id="{video_id}" \n  title="{title}" \n/>'
            )
            content = re.sub(
                r"(<AudioVerdictPlayer[^/]+/>)",
                rf"\1{embed_block}",
                content,
                count=1,
            )

        mdx_path.write_text(content, encoding="utf-8", newline="\n")
        print(f"Updated {mdx_path} with youtubeId={video_id}")


def main():
    parser = argparse.ArgumentParser(description="Upload video to YouTube & embed ID")
    parser.add_argument("--slug", required=True, help="Article slug")
    parser.add_argument("--video", required=True, help="Path to MP4 video")
    parser.add_argument("--thumbnail", help="Path to 16:9 thumbnail JPG/PNG")
    parser.add_argument("--package", help="Path to youtube/<package>.md")
    parser.add_argument("--title", help="Override title")
    parser.add_argument("--description", help="Override description")
    parser.add_argument("--tags", help="Comma-separated tags override")
    parser.add_argument("--category-id", default="28", help="28=Science & Technology")
    parser.add_argument(
        "--privacy",
        default="unlisted",
        choices=["public", "unlisted", "private"],
    )
    parser.add_argument(
        "--no-embed", action="store_true", help="Skip updating EN/HI MDX files"
    )
    args = parser.parse_args()

    meta = {"title": args.slug, "description": "", "tags": []}
    if args.package:
        meta = parse_package(Path(args.package))
    if args.title:
        meta["title"] = args.title[:100]
    if args.description:
        meta["description"] = args.description
    if args.tags:
        meta["tags"] = [t.strip() for t in args.tags.split(",") if t.strip()]

    youtube = get_youtube_service()

    body = {
        "snippet": {
            "title": meta["title"],
            "description": meta["description"],
            "tags": meta["tags"],
            "categoryId": args.category_id,
            "defaultLanguage": "en",
            "defaultAudioLanguage": "en-US",
        },
        "status": {
            "privacyStatus": args.privacy,
            "selfDeclaredMadeForKids": False,
        },
    }

    print(f"Uploading {args.video} as '{meta['title']}' ({args.privacy})...")
    media = MediaFileUpload(args.video, chunksize=8 * 1024 * 1024, resumable=True)
    request = youtube.videos().insert(part="snippet,status", body=body, media_body=media)

    response = None
    while response is None:
        status, response = request.next_chunk()
        if status:
            print(f"Upload progress: {int(status.progress() * 100)}%")

    video_id = response["id"]
    print(f"Uploaded successfully! URL: https://youtu.be/{video_id} (ID: {video_id})")

    if args.thumbnail and os.path.exists(args.thumbnail):
        youtube.thumbnails().set(
            videoId=video_id,
            media_body=MediaFileUpload(args.thumbnail),
        ).execute()
        print(f"Thumbnail set from {args.thumbnail}")

    if not args.no_embed:
        embed_youtube_id(args.slug, video_id, meta["title"])


if __name__ == "__main__":
    main()
