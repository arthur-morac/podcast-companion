import os
from typing import List, Optional
from urllib.parse import urlparse
import requests
from fastapi import FastAPI, HTTPException, Query
from fastapi.responses import FileResponse, Response, StreamingResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

import ai_service
import podcast_service
import storage
import supabase_client


BASE_DIR = os.path.dirname(os.path.abspath(__file__))
STATIC_DIR = os.path.join(BASE_DIR, "static")


def load_env_file():
    """Load key-value pairs from the local .env file into os.environ."""
    env_path = os.path.join(BASE_DIR, ".env")
    if not os.path.exists(env_path):
        return
    with open(env_path, "r", encoding="utf-8") as file_handle:
        lines = file_handle.readlines()
    for raw_line in lines:
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        eq_index = line.find("=")
        key = line[:eq_index].strip()
        value = line[eq_index + 1:].strip().strip('"').strip("'")
        if key and value and not os.environ.get(key):
            os.environ[key] = value


load_env_file()

app = FastAPI(title="Podcast Companion")

if not os.path.exists(STATIC_DIR):
    os.makedirs(STATIC_DIR)

app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")


@app.middleware("http")
async def disable_static_cache(request, call_next):
    """Prevent stale CSS/JS caching during local and mobile testing."""
    response = await call_next(request)
    if request.url.path.startswith("/static/") or request.url.path == "/":
        response.headers["Cache-Control"] = "no-store, no-cache, must-revalidate, max-age=0"
    return response


class LibraryPodcastPayload(BaseModel):
    id: str = ""
    title: str
    author: str = ""
    feed_url: str
    artwork: str = ""
    source: str = ""
    genre: str = ""


class HistoryPayload(BaseModel):
    audio_url: str
    episode_title: str
    podcast_title: str
    podcast_author: str = ""
    podcast_artwork: str = ""
    feed_url: str = ""
    position_seconds: int = 0
    duration_seconds: int = 0
    completed: bool = False
    next_episode: Optional[dict] = None


class NotePayload(BaseModel):
    podcast_title: str = ""
    podcast_artwork: str = ""
    feed_url: str = ""
    episode_title: str = ""
    audio_url: str = ""
    timestamp_seconds: int = 0
    timestamp_label: str = "00:00"
    text: str


class NoteUpdatePayload(BaseModel):
    text: str


class TakeawaysPayload(BaseModel):
    episode_key: str
    podcast_title: str = ""
    podcast_artwork: str = ""
    episode_title: str = ""
    audio_url: str = ""
    transcript_url: str = ""
    points: List[str] = []
    ai_generated: bool = False


class TranscriptPreparePayload(BaseModel):
    audio_url: str
    episode_title: str = ""
    podcast_title: str = ""
    transcript_url: str = ""


class RecommendationPayload(BaseModel):
    podcast_id: str = ""
    podcast_title: str
    episode_title: str = ""
    author: str = ""
    artwork: str = ""
    feed_url: str = ""
    podcast_url: str = ""
    audio_url: str = ""
    rating: int = 5
    comment: str = ""


class VoiceInputPayload(BaseModel):
    podcast_title: str = ""
    podcast_artwork: str = ""
    feed_url: str = ""
    episode_title: str = ""
    audio_url: str = ""
    transcript_url: str = ""
    timestamp_seconds: int = 0
    timestamp_label: str = "00:00"
    transcript: str
    conversation_history: List[dict] = []


class TtsPayload(BaseModel):
    text: str


class QueuePayload(BaseModel):
    items: List[dict] = []


@app.get("/")
def serve_index():
    """Serve the main PWA entry page."""
    index_path = os.path.join(STATIC_DIR, "index.html")
    return FileResponse(index_path)


@app.get("/manifest.json")
def serve_manifest():
    """Serve the PWA web app manifest."""
    manifest_path = os.path.join(STATIC_DIR, "manifest.json")
    return FileResponse(manifest_path, media_type="application/manifest+json")


@app.get("/api/health")
def health_check():
    """Report server readiness and configured AI keys."""
    has_gemini = bool(os.environ.get("GEMINI_API_KEY"))
    has_deepgram = bool(os.environ.get("DEEPGRAM_API_KEY"))
    has_supabase = supabase_client.is_supabase_configured()
    storage_mode = "supabase" if has_supabase else "local"
    return {
        "status": "ok",
        "voice_ai_ready": has_gemini,
        "deepgram_ready": has_deepgram,
        "supabase_ready": has_supabase,
        "storage_mode": storage_mode
    }


@app.get("/api/search")
def search_podcasts(q: str = Query(..., min_length=1)):
    """Search podcasts by term or resolve a pasted RSS/Radio France/Apple URL."""
    try:
        results = podcast_service.search_podcasts(q)
        return {"results": results}
    except Exception as exc:
        raise HTTPException(status_code=502, detail=str(exc))


@app.get("/api/discover")
def discover_categories():
    """Return French podcast suggestions grouped by category."""
    try:
        categories = podcast_service.get_discover_categories()
        return {"categories": categories}
    except Exception as exc:
        raise HTTPException(status_code=502, detail=str(exc))


@app.get("/api/suggestions")
def get_suggestions():
    """Return podcast suggestions matched to the user's saved library."""
    library = storage.get_library()
    suggestions = podcast_service.get_taste_suggestions(library)
    return {"suggestions": suggestions}


@app.get("/api/resolve-podcast")
def resolve_podcast(podcast_id: str = Query(..., min_length=1)):
    """Resolve a podcast's RSS feed and metadata by its Apple podcast ID."""
    try:
        resolved = podcast_service.resolve_podcast_by_id(podcast_id)
        if not resolved:
            raise HTTPException(status_code=404, detail="Podcast not found")
        return {"podcast": resolved}
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=502, detail=str(exc))


@app.get("/api/episodes")
def get_episodes(feed_url: str = Query(..., min_length=5)):
    """Fetch episodes for a given RSS feed URL."""
    try:
        data = podcast_service.fetch_episodes(feed_url)
        return data
    except Exception as exc:
        raise HTTPException(status_code=502, detail=str(exc))


@app.get("/api/artwork-proxy")
def proxy_artwork(url: str = Query(..., min_length=8)):
    """Proxy external podcast artwork image bytes for same-origin color extraction."""
    parsed = urlparse(url)
    if parsed.scheme not in ("http", "https") or not parsed.netloc:
        raise HTTPException(status_code=400, detail="Invalid artwork URL")
    try:
        upstream = requests.get(url, timeout=8, stream=True)
        if upstream.status_code != 200:
            raise HTTPException(status_code=502, detail="Artwork fetch failed")
        content_type = upstream.headers.get("Content-Type", "image/jpeg")
        if not content_type.startswith("image/"):
            raise HTTPException(status_code=400, detail="URL is not an image")
        chunks = []
        total_bytes = 0
        max_bytes = 5 * 1024 * 1024
        for chunk in upstream.iter_content(chunk_size=16384):
            if not chunk:
                continue
            total_bytes = total_bytes + len(chunk)
            if total_bytes > max_bytes:
                raise HTTPException(status_code=413, detail="Artwork image too large")
            chunks.append(chunk)
        image_bytes = b"".join(chunks)
        return Response(
            content=image_bytes,
            media_type=content_type,
            headers={"Cache-Control": "public, max-age=86400"}
        )
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=502, detail=str(exc))


@app.get("/api/library")
def list_library():
    """Return all saved podcasts."""
    items = storage.get_library()
    return {"items": items}


@app.post("/api/library")
def save_to_library(payload: LibraryPodcastPayload):
    """Save a podcast to the user's library."""
    saved = storage.add_to_library(payload.model_dump())
    return {"item": saved}


@app.delete("/api/library/{podcast_id}")
def delete_from_library(podcast_id: str):
    """Remove a podcast from the user's library."""
    removed = storage.remove_from_library(podcast_id)
    if not removed:
        raise HTTPException(status_code=404, detail="Podcast not found")
    return {"deleted": True}


@app.get("/api/history")
def list_history():
    """Return recent listening history."""
    items = storage.get_history()
    return {"items": items}


@app.post("/api/history")
def save_history(payload: HistoryPayload):
    """Update listening progress for an episode."""
    saved = storage.upsert_history_item(payload.model_dump())
    return {"item": saved}


@app.get("/api/notes")
def list_notes():
    """Return all saved voluntary timestamped notes and episode takeaways."""
    notes = storage.get_notes()
    takeaways = storage.get_all_takeaways()
    return {
        "notes": notes,
        "takeaways": takeaways
    }


@app.post("/api/notes")
def create_note(payload: NotePayload):
    """Save a new voluntary timestamped note."""
    if not payload.text.strip():
        raise HTTPException(status_code=400, detail="Note text cannot be empty")
    created = storage.add_note(payload.model_dump())
    return {"note": created}


@app.put("/api/notes/{note_id}")
def edit_note(note_id: str, payload: NoteUpdatePayload):
    """Update an existing note's text."""
    if not payload.text.strip():
        raise HTTPException(status_code=400, detail="Note text cannot be empty")
    updated = storage.update_note(note_id, payload.text)
    if updated is None:
        raise HTTPException(status_code=404, detail="Note not found")
    return {"note": updated}


@app.delete("/api/notes/{note_id}")
def remove_note(note_id: str):
    """Delete a saved note by ID."""
    deleted = storage.delete_note(note_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Note not found")
    return {"deleted": True}


@app.post("/api/takeaways")
def upsert_takeaways(payload: TakeawaysPayload):
    """Save or update the 'A retenir' points for an episode."""
    saved = storage.save_episode_takeaways(payload.episode_key, payload.model_dump())
    return {"takeaway": saved}


@app.post("/api/takeaways/generate")
def generate_takeaways(payload: TakeawaysPayload):
    """Generate 3 key takeaways for an episode using Deepgram transcript and Gemini AI."""
    has_gemini = bool(os.environ.get("GEMINI_API_KEY"))
    if not has_gemini:
        return {
            "ai_ready": False,
            "message": "Clé GEMINI_API_KEY non configurée : ajoutez ou modifiez les 3 points manuellement pour le moment."
        }
    try:
        segments = ai_service.get_or_create_transcript(
            audio_url=payload.audio_url,
            episode_title=payload.episode_title,
            podcast_title=payload.podcast_title,
            transcript_url=payload.transcript_url
        )
        if not segments:
            raise HTTPException(status_code=400, detail="No transcript available for this episode")
        points = ai_service.generate_episode_takeaways_ai(
            podcast_title=payload.podcast_title,
            episode_title=payload.episode_title,
            transcript_segments=segments
        )
        saved = storage.save_episode_takeaways(
            payload.episode_key,
            {
                "podcast_title": payload.podcast_title,
                "podcast_artwork": payload.podcast_artwork,
                "episode_title": payload.episode_title,
                "points": points,
                "ai_generated": True
            }
        )
        return {
            "ai_ready": True,
            "takeaway": saved
        }
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=502, detail=str(exc))


@app.post("/api/transcript/prepare")
def prepare_transcript(payload: TranscriptPreparePayload):
    """Prepare and cache the timestamped transcript for an episode."""
    try:
        segments = ai_service.get_or_create_transcript(
            audio_url=payload.audio_url,
            episode_title=payload.episode_title,
            podcast_title=payload.podcast_title,
            transcript_url=payload.transcript_url
        )
        return {
            "ready": len(segments) > 0,
            "segments_count": len(segments)
        }
    except Exception as exc:
        raise HTTPException(status_code=502, detail=str(exc))


@app.get("/api/sharing")
def list_sharing():
    """Return friends' recent listens and the user's shared recommendations."""
    return storage.get_sharing_data()


@app.post("/api/sharing/recommend")
def create_recommendation(payload: RecommendationPayload):
    """Add a recommendation to share with friends."""
    if not payload.podcast_title.strip():
        raise HTTPException(status_code=400, detail="Podcast title required")
    created = storage.add_my_recommendation(payload.model_dump())
    return {"recommendation": created}


@app.delete("/api/sharing/recommend/{rec_id}")
def delete_recommendation(rec_id: str):
    """Delete one of the user's recommendations."""
    deleted = storage.delete_my_recommendation(rec_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Recommendation not found")
    return {"deleted": True}


def detect_voice_intent(text):
    """Classify a spoken utterance as either a voluntary note or a question."""
    lowered = text.strip().lower()
    note_prefixes = [
        "note ",
        "noter ",
        "note ça",
        "note ca",
        "retiens ",
        "retenir ",
        "enregistre ",
        "mets en note",
        "ajoute une note",
        "à noter"
    ]
    for prefix in note_prefixes:
        if lowered.startswith(prefix):
            return "note"
    if lowered.endswith("?"):
        return "question"
    question_words = [
        "qui ",
        "quoi ",
        "quel ",
        "quelle ",
        "quand ",
        "où ",
        "ou ",
        "pourquoi ",
        "comment ",
        "combien ",
        "c'est qui",
        "c'est quoi",
        "qu'est-ce",
        "résume",
        "explique",
        "dis-moi"
    ]
    for word in question_words:
        if word in lowered:
            return "question"
    return "note"


@app.get("/api/queue")
def list_queue():
    """Return the playback queue."""
    items = storage.get_queue()
    return {"items": items}


@app.put("/api/queue")
def update_queue(payload: QueuePayload):
    """Replace and persist the playback queue."""
    saved = storage.save_queue(payload.items)
    return {"items": saved}


@app.post("/api/voice-intent")
def handle_voice_intent(payload: VoiceInputPayload):
    """Automatically route spoken input to either a saved note or an AI answer using Gemini."""
    cleaned = payload.transcript.strip()
    if not cleaned:
        raise HTTPException(status_code=400, detail="Transcript cannot be empty")

    has_gemini = bool(os.environ.get("GEMINI_API_KEY"))
    if not has_gemini:
        intent = detect_voice_intent(cleaned)
        if intent == "note":
            created = storage.add_note(
                {
                    "podcast_title": payload.podcast_title,
                    "podcast_artwork": payload.podcast_artwork,
                    "feed_url": payload.feed_url,
                    "episode_title": payload.episode_title,
                    "audio_url": payload.audio_url,
                    "timestamp_seconds": payload.timestamp_seconds,
                    "timestamp_label": payload.timestamp_label,
                    "text": cleaned
                }
            )
            return {
                "intent": "note",
                "note": created,
                "reply": "Noté à " + payload.timestamp_label
            }
        return {
            "intent": "question",
            "note": None,
            "reply": "Question comprise (« " + cleaned + " »). Ajoutez GEMINI_API_KEY pour obtenir la réponse."
        }

    try:
        segments = []
        if payload.audio_url:
            segments = ai_service.get_or_create_transcript(
                audio_url=payload.audio_url,
                episode_title=payload.episode_title,
                podcast_title=payload.podcast_title,
                transcript_url=payload.transcript_url
            )
        ai_result = ai_service.process_voice_with_gemini(
            user_transcript=cleaned,
            podcast_title=payload.podcast_title,
            episode_title=payload.episode_title,
            timestamp_seconds=payload.timestamp_seconds,
            transcript_segments=segments,
            conversation_history=payload.conversation_history
        )
        if ai_result["intent"] == "note":
            final_text = ai_result["note_text"] or cleaned
            created = storage.add_note(
                {
                    "podcast_title": payload.podcast_title,
                    "podcast_artwork": payload.podcast_artwork,
                    "feed_url": payload.feed_url,
                    "episode_title": payload.episode_title,
                    "audio_url": payload.audio_url,
                    "timestamp_seconds": payload.timestamp_seconds,
                    "timestamp_label": payload.timestamp_label,
                    "text": final_text
                }
            )
            return {
                "intent": "note",
                "note": created,
                "reply": ai_result["reply"] or ("Noté à " + payload.timestamp_label)
            }

        return {
            "intent": "question",
            "note": None,
            "reply": ai_result["reply"]
        }
    except Exception as exc:
        raise HTTPException(status_code=502, detail=str(exc))


@app.get("/api/tts")
async def stream_tts(text: str = Query(..., min_length=1)):
    """Stream natural French speech audio so playback starts immediately."""
    cleaned = text.strip()
    if not cleaned:
        raise HTTPException(status_code=400, detail="Text cannot be empty")
    return StreamingResponse(
        ai_service.stream_speech_mp3(cleaned),
        media_type="audio/mpeg"
    )


@app.post("/api/tts")
async def synthesize_tts(payload: TtsPayload):
    """Synthesize natural French speech audio for an assistant reply."""
    text = payload.text.strip()
    if not text:
        raise HTTPException(status_code=400, detail="Text cannot be empty")
    try:
        audio_bytes = await ai_service.synthesize_speech_mp3(text)
        if not audio_bytes:
            raise HTTPException(status_code=502, detail="Empty audio returned")
        return Response(content=audio_bytes, media_type="audio/mpeg")
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=502, detail=str(exc))
