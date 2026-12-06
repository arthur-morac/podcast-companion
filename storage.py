import json
import os
import uuid
from datetime import datetime, timezone

import supabase_client


DATA_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "data")
STORAGE_FILE = os.path.join(DATA_DIR, "storage.json")

DEFAULT_PODCAST = {
    "id": "1718035657",
    "title": "En 6 dates clés",
    "author": "France Inter",
    "feed_url": "https://radiofrance-podcast.net/podcast09/podcast_f265a768-2a3e-4343-bad2-606a71a16f68.xml",
    "artwork": "https://is1-ssl.mzstatic.com/image/thumb/Podcasts211/v4/05/c3/87/05c3872c-7a94-d714-88c3-d4f9c1d009ba/mza_7920125300141385790.jpg/600x600bb.jpg",
    "source": "Radio France",
    "genre": "Histoire"
}

DEFAULT_FRIEND_PICKS = [
    {
        "id": "friend_1",
        "friend_name": "Lucas",
        "comment": "Incroyable épisode sur les grands procès historiques, parfait pour courir.",
        "podcast_id": "1718035657",
        "podcast_title": "En 6 dates clés",
        "author": "France Inter",
        "feed_url": "https://radiofrance-podcast.net/podcast09/podcast_f265a768-2a3e-4343-bad2-606a71a16f68.xml",
        "artwork": "https://is1-ssl.mzstatic.com/image/thumb/Podcasts211/v4/05/c3/87/05c3872c-7a94-d714-88c3-d4f9c1d009ba/mza_7920125300141385790.jpg/600x600bb.jpg"
    },
    {
        "id": "friend_2",
        "friend_name": "Camille",
        "comment": "Je viens de finir ce podcast de récit intime, hyper prenant du début à la fin.",
        "podcast_id": "1152180268",
        "podcast_title": "Transfert",
        "author": "Slate.fr",
        "feed_url": "",
        "artwork": "https://is1-ssl.mzstatic.com/image/thumb/Podcasts126/v4/1c/71/3b/1c713b7c-184a-a6a8-38aa-8405044406e1/mza_1124372395626707305.jpg/600x600bb.jpg"
    }
]


def ensure_storage_file():
    """Create the data directory and initial JSON storage file if needed."""
    if not os.path.exists(DATA_DIR):
        os.makedirs(DATA_DIR)
    if not os.path.exists(STORAGE_FILE):
        initial_data = {
            "library": [DEFAULT_PODCAST],
            "history": [],
            "notes": [],
            "takeaways": {},
            "shared_recommendations": [],
            "friend_activity": DEFAULT_FRIEND_PICKS
        }
        save_storage(initial_data)


def load_storage():
    """Read and return the JSON storage dictionary with all expected keys."""
    ensure_storage_file()
    with open(STORAGE_FILE, "r", encoding="utf-8") as file_handle:
        content = json.load(file_handle)
    if "library" not in content:
        content["library"] = [DEFAULT_PODCAST]
    if "history" not in content:
        content["history"] = []
    if "notes" not in content:
        content["notes"] = []
    if "takeaways" not in content:
        content["takeaways"] = {}
    if "shared_recommendations" not in content:
        content["shared_recommendations"] = []
    if "friend_activity" not in content:
        content["friend_activity"] = DEFAULT_FRIEND_PICKS
    if "queue" not in content:
        content["queue"] = []
    return content


def save_storage(data):
    """Write the storage dictionary to disk as formatted JSON."""
    if not os.path.exists(DATA_DIR):
        os.makedirs(DATA_DIR)
    with open(STORAGE_FILE, "w", encoding="utf-8") as file_handle:
        json.dump(data, file_handle, indent=2, ensure_ascii=False)


def get_library():
    """Return the list of saved podcasts."""
    if supabase_client.is_supabase_configured():
        rows = supabase_client.select_rows(
            "library_podcasts",
            {"order": "created_at.desc"}
        )
        return rows
    data = load_storage()
    return data["library"]


def add_to_library(podcast):
    """Add a podcast to the saved library if it is not already present."""
    feed_url = podcast.get("feed_url", "")
    podcast_id = str(podcast.get("id", ""))

    if supabase_client.is_supabase_configured():
        existing_rows = supabase_client.select_rows("library_podcasts")
        for existing in existing_rows:
            if feed_url and existing.get("feed_url") == feed_url:
                return existing
            if podcast_id and str(existing.get("id", "")) == podcast_id:
                return existing

        if not podcast_id:
            podcast_id = str(uuid.uuid4())[:8]

        new_entry = {
            "id": podcast_id,
            "title": podcast.get("title", "Podcast"),
            "author": podcast.get("author", ""),
            "feed_url": feed_url,
            "artwork": podcast.get("artwork", ""),
            "source": podcast.get("source", ""),
            "genre": podcast.get("genre", "")
        }
        return supabase_client.insert_row("library_podcasts", new_entry)

    data = load_storage()
    library = data["library"]

    for existing in library:
        if feed_url and existing.get("feed_url") == feed_url:
            return existing
        if podcast_id and str(existing.get("id", "")) == podcast_id:
            return existing

    if not podcast_id:
        podcast_id = str(uuid.uuid4())[:8]

    new_entry = {
        "id": podcast_id,
        "title": podcast.get("title", "Podcast"),
        "author": podcast.get("author", ""),
        "feed_url": feed_url,
        "artwork": podcast.get("artwork", ""),
        "source": podcast.get("source", ""),
        "genre": podcast.get("genre", "")
    }
    library.insert(0, new_entry)
    save_storage(data)
    return new_entry


def remove_from_library(podcast_id):
    """Remove a podcast from the library by its ID."""
    if supabase_client.is_supabase_configured():
        deleted_rows = supabase_client.delete_rows(
            "library_podcasts",
            {"id": "eq." + str(podcast_id)}
        )
        return len(deleted_rows) > 0

    data = load_storage()
    updated_library = []
    removed = False
    for item in data["library"]:
        if str(item.get("id", "")) == str(podcast_id):
            removed = True
        else:
            updated_library.append(item)
    data["library"] = updated_library
    save_storage(data)
    return removed


def get_history():
    """Return recent listening history items sorted most recent first."""
    if supabase_client.is_supabase_configured():
        rows = supabase_client.select_rows(
            "listening_history",
            {"order": "updated_at.desc", "limit": "30"}
        )
        return rows
    data = load_storage()
    return data["history"]


def upsert_history_item(payload):
    """Insert or update an episode in listening history."""
    audio_url = payload.get("audio_url", "")
    now_iso = datetime.now(timezone.utc).isoformat()
    entry = {
        "audio_url": audio_url,
        "episode_title": payload.get("episode_title", ""),
        "podcast_title": payload.get("podcast_title", ""),
        "podcast_author": payload.get("podcast_author", ""),
        "podcast_artwork": payload.get("podcast_artwork", ""),
        "feed_url": payload.get("feed_url", ""),
        "position_seconds": int(payload.get("position_seconds", 0)),
        "duration_seconds": int(payload.get("duration_seconds", 0)),
        "completed": bool(payload.get("completed", False)),
        "next_episode": payload.get("next_episode"),
        "updated_at": now_iso
    }

    if supabase_client.is_supabase_configured():
        return supabase_client.upsert_row(
            "listening_history",
            entry,
            on_conflict="audio_url"
        )

    data = load_storage()
    history = data["history"]
    filtered = []
    for item in history:
        if item.get("audio_url") != audio_url:
            filtered.append(item)

    filtered.insert(0, entry)
    data["history"] = filtered[:30]
    save_storage(data)
    return entry


def get_notes():
    """Return all saved voluntary timestamped notes."""
    if supabase_client.is_supabase_configured():
        rows = supabase_client.select_rows(
            "notes",
            {"order": "created_at.desc"}
        )
        return rows
    data = load_storage()
    return data["notes"]


def add_note(note_payload):
    """Create and save a new voluntary timestamped note."""
    now_iso = datetime.now(timezone.utc).isoformat()
    note_entry = {
        "id": str(uuid.uuid4())[:10],
        "podcast_title": note_payload.get("podcast_title", ""),
        "podcast_artwork": note_payload.get("podcast_artwork", ""),
        "feed_url": note_payload.get("feed_url", ""),
        "episode_title": note_payload.get("episode_title", ""),
        "audio_url": note_payload.get("audio_url", ""),
        "timestamp_seconds": int(note_payload.get("timestamp_seconds", 0)),
        "timestamp_label": note_payload.get("timestamp_label", "00:00"),
        "text": note_payload.get("text", "").strip(),
        "created_at": now_iso
    }

    if supabase_client.is_supabase_configured():
        return supabase_client.insert_row("notes", note_entry)

    data = load_storage()
    data["notes"].insert(0, note_entry)
    save_storage(data)
    return note_entry


def update_note(note_id, new_text):
    """Update the text of an existing note."""
    cleaned_text = new_text.strip()
    if supabase_client.is_supabase_configured():
        updated_rows = supabase_client.update_rows(
            "notes",
            {"id": "eq." + str(note_id)},
            {"text": cleaned_text}
        )
        if updated_rows:
            return updated_rows[0]
        return None

    data = load_storage()
    updated_item = None
    for note in data["notes"]:
        if note.get("id") == note_id:
            note["text"] = cleaned_text
            updated_item = note
            break
    if updated_item is not None:
        save_storage(data)
    return updated_item


def delete_note(note_id):
    """Delete a saved note by ID."""
    if supabase_client.is_supabase_configured():
        deleted_rows = supabase_client.delete_rows(
            "notes",
            {"id": "eq." + str(note_id)}
        )
        return len(deleted_rows) > 0

    data = load_storage()
    updated_notes = []
    deleted = False
    for note in data["notes"]:
        if note.get("id") == note_id:
            deleted = True
        else:
            updated_notes.append(note)
    data["notes"] = updated_notes
    save_storage(data)
    return deleted


def get_all_takeaways():
    """Return the dictionary of key takeaways indexed by episode key."""
    if supabase_client.is_supabase_configured():
        rows = supabase_client.select_rows("episode_takeaways")
        result = {}
        for row in rows:
            episode_key = row.get("episode_key", "")
            if episode_key:
                result[episode_key] = row
        return result
    data = load_storage()
    return data["takeaways"]


def save_episode_takeaways(episode_key, payload):
    """Save or update key takeaways for an episode."""
    now_iso = datetime.now(timezone.utc).isoformat()
    points = payload.get("points", [])
    cleaned_points = []
    for pt in points:
        text = str(pt).strip()
        if text:
            cleaned_points.append(text)

    entry = {
        "episode_key": episode_key,
        "podcast_title": payload.get("podcast_title", ""),
        "podcast_artwork": payload.get("podcast_artwork", ""),
        "episode_title": payload.get("episode_title", ""),
        "points": cleaned_points,
        "ai_generated": bool(payload.get("ai_generated", False)),
        "updated_at": now_iso
    }

    if supabase_client.is_supabase_configured():
        return supabase_client.upsert_row(
            "episode_takeaways",
            entry,
            on_conflict="episode_key"
        )

    data = load_storage()
    data["takeaways"][episode_key] = entry
    save_storage(data)
    return entry


def get_sharing_data():
    """Return friend activity and the user's shared recommendations."""
    if supabase_client.is_supabase_configured():
        friends_rows = supabase_client.select_rows(
            "friend_activity",
            {"order": "created_at.asc"}
        )
        rec_rows = supabase_client.select_rows(
            "shared_recommendations",
            {"order": "created_at.desc"}
        )
        return {
            "friends_activity": friends_rows,
            "my_recommendations": rec_rows
        }

    data = load_storage()
    return {
        "friends_activity": data["friend_activity"],
        "my_recommendations": data["shared_recommendations"]
    }


def add_my_recommendation(payload):
    """Add a podcast or episode recommendation for friends."""
    now_iso = datetime.now(timezone.utc).isoformat()
    raw_rating = int(payload.get("rating", 5))
    clamped_rating = max(1, min(5, raw_rating))
    entry = {
        "id": str(uuid.uuid4())[:10],
        "podcast_id": str(payload.get("podcast_id", "")),
        "podcast_title": payload.get("podcast_title", ""),
        "episode_title": payload.get("episode_title", ""),
        "author": payload.get("author", ""),
        "artwork": payload.get("artwork", ""),
        "feed_url": payload.get("feed_url", ""),
        "podcast_url": payload.get("podcast_url", ""),
        "audio_url": payload.get("audio_url", ""),
        "rating": clamped_rating,
        "comment": payload.get("comment", "").strip(),
        "created_at": now_iso
    }

    if supabase_client.is_supabase_configured():
        return supabase_client.insert_row("shared_recommendations", entry)

    data = load_storage()
    data["shared_recommendations"].insert(0, entry)
    save_storage(data)
    return entry


def delete_my_recommendation(rec_id):
    """Delete one of the user's shared recommendations."""
    if supabase_client.is_supabase_configured():
        deleted_rows = supabase_client.delete_rows(
            "shared_recommendations",
            {"id": "eq." + str(rec_id)}
        )
        return len(deleted_rows) > 0

    data = load_storage()
    updated = []
    deleted = False
    for rec in data["shared_recommendations"]:
        if rec.get("id") == rec_id:
            deleted = True
        else:
            updated.append(rec)
    data["shared_recommendations"] = updated
    save_storage(data)
    return deleted


def get_queue():
    """Return the saved playback queue list."""
    if supabase_client.is_supabase_configured():
        rows = supabase_client.select_rows(
            "app_state",
            {"key": "eq.queue"}
        )
        if rows:
            value = rows[0].get("value")
            if isinstance(value, list):
                return value
        return []

    data = load_storage()
    return data["queue"]


def save_queue(queue_items):
    """Persist the full playback queue list."""
    if supabase_client.is_supabase_configured():
        now_iso = datetime.now(timezone.utc).isoformat()
        row = {
            "key": "queue",
            "value": queue_items,
            "updated_at": now_iso
        }
        saved_row = supabase_client.upsert_row(
            "app_state",
            row,
            on_conflict="key"
        )
        value = saved_row.get("value")
        if isinstance(value, list):
            return value
        return queue_items

    data = load_storage()
    data["queue"] = queue_items
    save_storage(data)
    return data["queue"]
