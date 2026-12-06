import hashlib
import json
import os
import re
import time
from datetime import datetime, timezone
import edge_tts
import requests

import supabase_client


DATA_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "data")
TRANSCRIPTS_DIR = os.path.join(DATA_DIR, "transcripts")

GEMINI_MODELS = [
    "gemini-flash-lite-latest",
    "gemini-flash-latest",
    "gemini-3.8-flash"
]


def ensure_transcripts_dir():
    """Ensure the local transcript cache folder exists."""
    if not os.path.exists(TRANSCRIPTS_DIR):
        os.makedirs(TRANSCRIPTS_DIR)


def get_transcript_cache_path(audio_url):
    """Build a deterministic cache file path from an episode audio URL."""
    encoded = audio_url.encode("utf-8")
    digest = hashlib.sha256(encoded).hexdigest()[:20]
    return os.path.join(TRANSCRIPTS_DIR, digest + ".json")


def format_mm_ss(seconds_value):
    """Format a float number of seconds into MM:SS or H:MM:SS."""
    total = max(0, int(seconds_value))
    hours = total // 3600
    remainder = total % 3600
    minutes = remainder // 60
    seconds = remainder % 60
    if hours > 0:
        return f"{hours}:{minutes:02d}:{seconds:02d}"
    return f"{minutes:02d}:{seconds:02d}"


def parse_timestamp_to_seconds(ts_text):
    """Convert VTT or SRT timestamp string like 00:01:23.450 into float seconds."""
    cleaned = ts_text.strip().replace(",", ".")
    parts = cleaned.split(":")
    if len(parts) == 3:
        hours = float(parts[0])
        minutes = float(parts[1])
        seconds = float(parts[2])
        return hours * 3600.0 + minutes * 60.0 + seconds
    if len(parts) == 2:
        minutes = float(parts[0])
        seconds = float(parts[1])
        return minutes * 60.0 + seconds
    return 0.0


def fetch_rss_transcript_segments(transcript_url):
    """Download and parse an RSS <podcast:transcript> file (JSON, VTT, or SRT)."""
    if not transcript_url:
        return []
    try:
        response = requests.get(transcript_url, timeout=15)
        if response.status_code != 200:
            return []
        content_type = response.headers.get("Content-Type", "").lower()
        body = response.text.strip()

        if "json" in content_type or body.startswith("{"):
            parsed = json.loads(body)
            raw_segments = parsed.get("segments", [])
            segments = []
            for seg in raw_segments:
                text = str(seg.get("body", seg.get("text", ""))).strip()
                if text:
                    segments.append({
                        "start": float(seg.get("startTime", seg.get("start", 0))),
                        "end": float(seg.get("endTime", seg.get("end", 0))),
                        "text": text
                    })
            return segments

        blocks = re.split(r"\r?\n\r?\n", body)
        segments = []
        for block in blocks:
            lines = [ln.strip() for ln in block.splitlines() if ln.strip()]
            time_line_idx = -1
            for idx, ln in enumerate(lines):
                if "-->" in ln:
                    time_line_idx = idx
                    break
            if time_line_idx == -1:
                continue
            time_parts = lines[time_line_idx].split("-->")
            start_sec = parse_timestamp_to_seconds(time_parts[0])
            end_sec = parse_timestamp_to_seconds(time_parts[1].split(" ")[0])
            text_lines = lines[time_line_idx + 1:]
            joined_text = re.sub(r"<[^>]+>", "", " ".join(text_lines)).strip()
            if joined_text:
                segments.append({
                    "start": start_sec,
                    "end": end_sec,
                    "text": joined_text
                })
        return segments
    except Exception:
        return []


def extract_deepgram_segments(dg_payload):
    """Extract timestamped text segments from a Deepgram listen JSON response."""
    results = dg_payload.get("results", {})
    utterances = results.get("utterances", [])
    segments = []

    for utt in utterances:
        text = (utt.get("transcript") or "").strip()
        if text:
            segments.append({
                "start": float(utt.get("start", 0.0)),
                "end": float(utt.get("end", 0.0)),
                "text": text
            })

    if segments:
        return segments

    channels = results.get("channels", [])
    if not channels:
        return []
    alternatives = channels[0].get("alternatives", [])
    if not alternatives:
        return []

    words = alternatives[0].get("words", [])
    if not words:
        full_text = (alternatives[0].get("transcript") or "").strip()
        if full_text:
            return [{"start": 0.0, "end": 0.0, "text": full_text}]
        return []

    chunk_words = []
    chunk_start = float(words[0].get("start", 0.0))
    for word_item in words:
        word_text = word_item.get("punctuated_word") or word_item.get("word") or ""
        chunk_words.append(word_text)
        word_end = float(word_item.get("end", chunk_start))
        if (word_end - chunk_start) >= 15.0 or word_text.endswith(".") or word_text.endswith("?") or word_text.endswith("!"):
            segments.append({
                "start": chunk_start,
                "end": word_end,
                "text": " ".join(chunk_words).strip()
            })
            chunk_words = []
            chunk_start = word_end

    if chunk_words:
        last_end = float(words[-1].get("end", chunk_start))
        segments.append({
            "start": chunk_start,
            "end": last_end,
            "text": " ".join(chunk_words).strip()
        })

    return segments


def transcribe_with_deepgram(audio_url):
    """Call Deepgram API to transcribe an audio URL with timestamps."""
    deepgram_key = os.environ.get("DEEPGRAM_API_KEY", "").strip()
    if not deepgram_key:
        raise RuntimeError("DEEPGRAM_API_KEY is not configured")

    endpoint = "https://api.deepgram.com/v1/listen"
    params = {
        "model": "nova-3",
        "detect_language": "true",
        "smart_format": "true",
        "utterances": "true"
    }
    headers = {
        "Authorization": "Token " + deepgram_key,
        "Content-Type": "application/json"
    }

    response = requests.post(
        endpoint,
        params=params,
        headers=headers,
        json={"url": audio_url},
        timeout=180
    )

    if response.status_code >= 400:
        audio_res = requests.get(
            audio_url,
            headers={"User-Agent": "PodcastCompanion/1.0"},
            timeout=90
        )
        audio_res.raise_for_status()
        content_type = audio_res.headers.get("Content-Type", "audio/mpeg")
        upload_headers = {
            "Authorization": "Token " + deepgram_key,
            "Content-Type": content_type
        }
        response = requests.post(
            endpoint,
            params=params,
            headers=upload_headers,
            data=audio_res.content,
            timeout=180
        )

    response.raise_for_status()
    dg_payload = response.json()
    return extract_deepgram_segments(dg_payload)


def get_audio_url_hash(audio_url):
    """Return a deterministic 20-character hash for an episode audio URL."""
    encoded = audio_url.encode("utf-8")
    return hashlib.sha256(encoded).hexdigest()[:20]


def get_or_create_transcript(audio_url, episode_title="", podcast_title="", transcript_url=""):
    """Return cached timestamped transcript segments, fetching or transcribing if needed."""
    if not audio_url:
        return []

    audio_hash = get_audio_url_hash(audio_url)
    use_supabase = supabase_client.is_supabase_configured()

    if use_supabase:
        cached_rows = supabase_client.select_rows(
            "transcript_cache",
            {"audio_url_hash": "eq." + audio_hash}
        )
        if cached_rows:
            cached_segments = cached_rows[0].get("segments", [])
            if cached_segments:
                return cached_segments
    else:
        ensure_transcripts_dir()
        cache_path = get_transcript_cache_path(audio_url)
        if os.path.exists(cache_path):
            with open(cache_path, "r", encoding="utf-8") as file_handle:
                cached_data = json.load(file_handle)
            cached_segments = cached_data.get("segments", [])
            if cached_segments:
                return cached_segments

    segments = fetch_rss_transcript_segments(transcript_url)
    source = "rss"
    if not segments:
        segments = transcribe_with_deepgram(audio_url)
        source = "deepgram"

    if use_supabase:
        now_iso = datetime.now(timezone.utc).isoformat()
        supabase_record = {
            "audio_url_hash": audio_hash,
            "audio_url": audio_url,
            "episode_title": episode_title,
            "podcast_title": podcast_title,
            "source": source,
            "segments": segments,
            "updated_at": now_iso
        }
        supabase_client.upsert_row(
            "transcript_cache",
            supabase_record,
            on_conflict="audio_url_hash"
        )
    else:
        cache_record = {
            "audio_url": audio_url,
            "episode_title": episode_title,
            "podcast_title": podcast_title,
            "source": source,
            "segments": segments
        }
        with open(cache_path, "w", encoding="utf-8") as file_handle:
            json.dump(cache_record, file_handle, indent=2, ensure_ascii=False)

    return segments


def build_context_window(segments, current_seconds, lookback_seconds=210):
    """Extract formatted transcript lines around the current playback timestamp."""
    if not segments:
        return ""
    window_start = max(0, int(current_seconds) - lookback_seconds)
    window_end = int(current_seconds) + 6

    lines = []
    for seg in segments:
        start_val = float(seg.get("start", 0.0))
        if start_val >= window_start and start_val <= window_end:
            label = format_mm_ss(start_val)
            lines.append("[" + label + "] " + seg.get("text", ""))

    if not lines:
        for seg in segments[:8]:
            label = format_mm_ss(seg.get("start", 0.0))
            lines.append("[" + label + "] " + seg.get("text", ""))

    return "\n".join(lines)


def call_gemini_json(prompt_text):
    """Send a prompt to Gemini API requesting structured JSON output with fallback."""
    gemini_key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not gemini_key:
        raise RuntimeError("GEMINI_API_KEY is not configured")

    headers = {
        "x-goog-api-key": gemini_key,
        "Content-Type": "application/json"
    }
    payload = {
        "contents": [
            {
                "parts": [
                    {"text": prompt_text}
                ]
            }
        ],
        "generationConfig": {
            "temperature": 0.3,
            "responseMimeType": "application/json"
        }
    }

    last_error = None
    for model_name in GEMINI_MODELS:
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{model_name}:generateContent"
        try:
            response = requests.post(url, headers=headers, json=payload, timeout=18)
            if response.status_code in (404, 429, 500, 503):
                last_error = RuntimeError(f"{model_name} returned HTTP {response.status_code}")
                time.sleep(0.5)
                continue
            response.raise_for_status()
            data = response.json()
            candidates = data.get("candidates", [])
            if not candidates:
                last_error = RuntimeError("Gemini returned no candidates")
                continue
            parts = candidates[0].get("content", {}).get("parts", [])
            if not parts:
                last_error = RuntimeError("Gemini returned empty content")
                continue
            raw_text = parts[0].get("text", "").strip()
            return json.loads(raw_text)
        except Exception as exc:
            last_error = exc
            time.sleep(0.5)

    raise last_error or RuntimeError("All Gemini models failed")


def process_voice_with_gemini(
    user_transcript,
    podcast_title,
    episode_title,
    timestamp_seconds,
    transcript_segments,
    conversation_history=None
):
    """Classify spoken input (question vs note) and return an ultra-concise response."""
    ts_label = format_mm_ss(timestamp_seconds)
    context_text = build_context_window(transcript_segments, timestamp_seconds, lookback_seconds=210)
    if not context_text:
        context_text = "(Transcript indisponible pour cet extrait.)"

    history_block = ""
    if conversation_history:
        history_lines = []
        for turn in conversation_history[-4:]:
            u_msg = turn.get("user", "")
            a_msg = turn.get("assistant", "")
            if u_msg or a_msg:
                history_lines.append("Auditeur : " + u_msg)
                history_lines.append("Assistant : " + a_msg)
        if history_lines:
            history_block = "Échange précédent :\n" + "\n".join(history_lines) + "\n\n"

    prompt = (
        "Tu es un assistant vocal de podcast pour quelqu'un qui court avec des écouteurs.\n"
        f"Podcast : {podcast_title}\n"
        f"Épisode : {episode_title}\n"
        f"Timestamp actuel : {ts_label}\n\n"
        "Extrait récent du transcript juste avant ce moment :\n"
        f"{context_text}\n\n"
        f"{history_block}"
        f"L'auditeur vient de dire : \"{user_transcript}\"\n\n"
        "Décide s'il s'agit :\n"
        "- d'une \"question\" (demande d'info, clarification, relance — NE DOIT PAS être sauvegardée en note),\n"
        "- ou d'une \"note\" (demande de retenir, noter, sauvegarder une idée ou un chiffre).\n\n"
        "RÈGLE CRITIQUE DE CONCISION :\n"
        "- Si intent=\"question\" : réponds en 1 à 2 phrases TRÈS COURTES maximum (environ 15 à 25 mots max). "
        "Va droit au but, zéro formule d'intro ou de politesse (pas de 'Voici', 'Il s'agit en fait de', 'Bien sûr').\n"
        "- Si intent=\"note\" : reply doit être simplement \"Noté.\".\n\n"
        "Réponds STRICTEMENT en JSON valide avec ces 3 clés :\n"
        "{\n"
        "  \"intent\": \"question\" ou \"note\",\n"
        "  \"reply\": \"Réponse ultra-courte en français prête à être lue à l'oral\",\n"
        "  \"note_text\": \"Si intent=note, reformulation propre et autonome en français. Sinon chaîne vide.\"\n"
        "}"
    )

    result = call_gemini_json(prompt)
    intent = result.get("intent", "question")
    if intent not in ("question", "note"):
        intent = "question"
    reply = str(result.get("reply", "")).strip()
    note_text = str(result.get("note_text", "")).strip()
    return {
        "intent": intent,
        "reply": reply,
        "note_text": note_text
    }


async def stream_speech_mp3(text, voice="fr-FR-DeniseNeural", rate="+10%"):
    """Stream natural French MP3 audio chunks using Edge neural TTS."""
    cleaned = (text or "").strip()
    if not cleaned:
        return
    communicate = edge_tts.Communicate(cleaned, voice, rate=rate)
    async for message in communicate.stream():
        if message.get("type") == "audio":
            chunk = message.get("data", b"")
            if chunk:
                yield chunk


async def synthesize_speech_mp3(text, voice="fr-FR-DeniseNeural", rate="+10%"):
    """Generate natural French MP3 audio bytes using Edge neural TTS."""
    chunks = []
    async for chunk in stream_speech_mp3(text, voice=voice, rate=rate):
        chunks.append(chunk)
    return b"".join(chunks)


def generate_episode_takeaways_ai(podcast_title, episode_title, transcript_segments):
    """Generate 3 concise key takeaways from the full episode transcript."""
    lines = []
    for seg in transcript_segments[:250]:
        lines.append("[" + format_mm_ss(seg.get("start", 0.0)) + "] " + seg.get("text", ""))
    full_excerpt = "\n".join(lines)
    if len(full_excerpt) > 28000:
        full_excerpt = full_excerpt[:28000]

    prompt = (
        "Tu résumes un épisode de podcast en français pour des notes personnelles.\n"
        f"Podcast : {podcast_title}\n"
        f"Épisode : {episode_title}\n\n"
        "Transcript :\n"
        f"{full_excerpt}\n\n"
        "Extrais exactement 3 enseignements clés concrets, précis et mémorables (1 à 2 phrases chacun).\n"
        "Réponds STRICTEMENT en JSON valide : {\"points\": [\"...\", \"...\", \"...\"]}"
    )
    result = call_gemini_json(prompt)
    raw_points = result.get("points", [])
    cleaned = []
    for item in raw_points[:3]:
        text = str(item).strip()
        if text:
            cleaned.append(text)
    return cleaned
