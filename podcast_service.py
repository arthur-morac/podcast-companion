import html
import re
import time
import unicodedata
import urllib.parse
import xml.etree.ElementTree as ET
import requests


REQUEST_HEADERS = {
    "User-Agent": "PodcastCompanion/1.0 (Personal Mobile PWA)"
}

RADIO_FRANCE_STATIONS = {
    "france inter": "franceinter",
    "france culture": "franceculture",
    "france musique": "francemusique",
    "franceinfo": "franceinfo",
    "france info": "franceinfo",
    "fip": "fip",
    "mouv'": "mouv",
    "mouv": "mouv",
    "ici": "ici",
    "france bleu": "francebleu"
}

DISCOVER_CATEGORIES = [
    {"id": "1489", "name": "Actualités"},
    {"id": "1487", "name": "Histoire"},
    {"id": "1545", "name": "Sport"},
    {"id": "1324", "name": "Philosophie & Société"},
    {"id": "1301", "name": "Arts"},
    {"id": "1512", "name": "Sommeil & Bien-être"},
    {"id": "1303", "name": "Humour"}
]

ITUNES_NS = "http://www.itunes.com/dtds/podcast-1.0.dtd"
PODCAST_NS = "https://podcastindex.org/namespace/1.0"

CATEGORY_CACHE = {
    "timestamp": 0,
    "data": None
}


def clean_html_text(raw_text):
    """Strip HTML tags and decode HTML entities from RSS descriptions."""
    if not raw_text:
        return ""
    without_tags = re.sub(r"<[^>]+>", " ", raw_text)
    unescaped = html.unescape(without_tags)
    collapsed = re.sub(r"\s+", " ", unescaped)
    return collapsed.strip()


def slugify_title(text):
    """Convert a podcast title into a URL-friendly lowercase slug."""
    normalized = unicodedata.normalize("NFD", text.lower())
    ascii_chars = []
    for char in normalized:
        if unicodedata.category(char) != "Mn":
            ascii_chars.append(char)
    joined = "".join(ascii_chars)
    replaced = re.sub(r"[^a-z0-9]+", "-", joined)
    return replaced.strip("-")


def format_duration_value(raw_duration):
    """Normalize an RSS duration value into a readable MM:SS or H:MM:SS string."""
    if not raw_duration:
        return ""
    value = str(raw_duration).strip()
    if ":" in value:
        parts = value.split(":")
        if len(parts) == 3 and parts[0] == "00":
            return parts[1] + ":" + parts[2]
        return value
    if value.isdigit():
        total_seconds = int(value)
        hours = total_seconds // 3600
        remainder = total_seconds % 3600
        minutes = remainder // 60
        seconds = remainder % 60
        if hours > 0:
            return f"{hours}:{minutes:02d}:{seconds:02d}"
        return f"{minutes:02d}:{seconds:02d}"
    return value


def extract_rss_from_radio_france_page(page_url):
    """Fetch a Radio France podcast webpage and extract its RSS XML URL."""
    try:
        response = requests.get(page_url, headers=REQUEST_HEADERS, timeout=10)
        if response.status_code != 200:
            return ""
        page_html = response.text
        pattern = r"https://radiofrance-podcast\.net/[^\s\"'<>]+\.xml"
        matches = re.findall(pattern, page_html)
        if matches:
            return matches[0]
    except Exception:
        return ""
    return ""


def try_resolve_radio_france_rss(artist_name, collection_name):
    """Attempt to locate a Radio France RSS feed from station and show names."""
    if not artist_name or not collection_name:
        return ""
    artist_lower = artist_name.strip().lower()
    station_slug = ""
    for station_key in RADIO_FRANCE_STATIONS:
        if station_key in artist_lower:
            station_slug = RADIO_FRANCE_STATIONS[station_key]
            break
    if not station_slug:
        return ""
    show_slug = slugify_title(collection_name)
    if not show_slug:
        return ""
    candidate_url = f"https://www.radiofrance.fr/{station_slug}/podcasts/{show_slug}"
    return extract_rss_from_radio_france_page(candidate_url)


def read_rss_channel_summary(feed_url):
    """Fetch basic podcast metadata from an RSS feed URL."""
    response = requests.get(feed_url, headers=REQUEST_HEADERS, timeout=12)
    response.raise_for_status()
    root = ET.fromstring(response.content)
    channel = root.find("channel")
    if channel is None:
        raise ValueError("Invalid RSS feed: missing channel element")

    title = channel.findtext("title") or "Podcast"
    author = channel.findtext(f"{{{ITUNES_NS}}}author")
    if not author:
        author = channel.findtext("managingEditor") or ""

    artwork = ""
    itunes_image = channel.find(f"{{{ITUNES_NS}}}image")
    if itunes_image is not None:
        artwork = itunes_image.attrib.get("href", "")
    if not artwork:
        image_tag = channel.find("image")
        if image_tag is not None:
            artwork = image_tag.findtext("url") or ""

    summary_id = str(abs(hash(feed_url)))[:10]
    return {
        "id": summary_id,
        "title": title.strip(),
        "author": author.strip(),
        "feed_url": feed_url,
        "artwork": artwork,
        "source": "RSS",
        "genre": ""
    }


def resolve_podcast_by_id(podcast_id):
    """Resolve a podcast summary and feed URL from an Apple Podcast numeric ID."""
    lookup_url = f"https://itunes.apple.com/lookup?id={podcast_id}&country=fr"
    response = requests.get(lookup_url, headers=REQUEST_HEADERS, timeout=10)
    response.raise_for_status()
    payload = response.json()
    raw_results = payload.get("results", [])
    formatted = format_itunes_results(raw_results, resolve_missing_rf=True)
    if formatted:
        return formatted[0]
    return None


def resolve_apple_podcasts_url(apple_url):
    """Extract the podcast ID from an Apple Podcasts URL and look up its feed."""
    match = re.search(r"id(\d+)", apple_url)
    if not match:
        return []
    podcast_id = match.group(1)
    resolved = resolve_podcast_by_id(podcast_id)
    if resolved:
        return [resolved]
    return []


def format_itunes_results(raw_results, resolve_missing_rf=False):
    """Convert raw iTunes API items into normalized podcast summary objects."""
    formatted = []
    for item in raw_results:
        title = item.get("collectionName") or item.get("trackName") or ""
        author = item.get("artistName") or ""
        feed_url = item.get("feedUrl") or ""
        artwork = item.get("artworkUrl600") or item.get("artworkUrl100") or ""
        podcast_id = str(item.get("collectionId") or item.get("trackId") or "")
        genre = item.get("primaryGenreName") or ""

        if not feed_url and resolve_missing_rf:
            feed_url = try_resolve_radio_france_rss(author, title)

        source_label = "Apple Podcasts"
        if "radiofrance-podcast.net" in feed_url:
            source_label = "Radio France"

        formatted.append({
            "id": podcast_id,
            "title": title,
            "author": author,
            "feed_url": feed_url,
            "artwork": artwork,
            "source": source_label,
            "genre": genre,
            "apple_url": item.get("collectionViewUrl", "")
        })
    return formatted


def search_podcasts(query):
    """Search podcasts by keyword or resolve a pasted Apple/Radio France/RSS URL."""
    cleaned = query.strip()
    if not cleaned:
        return []

    if cleaned.startswith("http://") or cleaned.startswith("https://"):
        if "podcasts.apple.com" in cleaned:
            return resolve_apple_podcasts_url(cleaned)
        if "radiofrance.fr" in cleaned:
            rss_url = extract_rss_from_radio_france_page(cleaned)
            if not rss_url:
                return []
            summary = read_rss_channel_summary(rss_url)
            summary["source"] = "Radio France"
            return [summary]
        summary = read_rss_channel_summary(cleaned)
        return [summary]

    encoded_query = urllib.parse.quote(cleaned)
    search_url = (
        f"https://itunes.apple.com/search?term={encoded_query}"
        f"&media=podcast&country=fr&limit=10"
    )
    response = requests.get(search_url, headers=REQUEST_HEADERS, timeout=10)
    response.raise_for_status()
    payload = response.json()
    raw_results = payload.get("results", [])

    formatted = []
    rf_attempts = 0
    for item in raw_results:
        should_resolve_rf = False
        if not item.get("feedUrl") and rf_attempts < 3:
            artist_lower = (item.get("artistName") or "").lower()
            for station_key in RADIO_FRANCE_STATIONS:
                if station_key in artist_lower:
                    should_resolve_rf = True
                    rf_attempts = rf_attempts + 1
                    break
        converted = format_itunes_results([item], resolve_missing_rf=should_resolve_rf)
        if converted:
            formatted.append(converted[0])

    return formatted


def fetch_top_podcasts_for_genre(genre_id, limit=8):
    """Fetch top French podcasts for an Apple Podcasts genre ID."""
    url = f"https://itunes.apple.com/fr/rss/toppodcasts/limit={limit}/genre={genre_id}/json"
    response = requests.get(url, headers=REQUEST_HEADERS, timeout=10)
    response.raise_for_status()
    payload = response.json()
    entries = payload.get("feed", {}).get("entry", [])

    items = []
    for entry in entries:
        id_obj = entry.get("id", {})
        attrs = id_obj.get("attributes", {})
        podcast_id = attrs.get("im:id", "")

        name_obj = entry.get("im:name", {})
        title = name_obj.get("label", "")

        artist_obj = entry.get("im:artist", {})
        author = artist_obj.get("label", "")

        images = entry.get("im:image", [])
        artwork = ""
        if images:
            last_image = images[-1]
            artwork = last_image.get("label", "")
            artwork = artwork.replace("170x170bb", "600x600bb")

        if podcast_id and title:
            items.append({
                "id": str(podcast_id),
                "title": title,
                "author": author,
                "artwork": artwork,
                "feed_url": ""
            })
    return items


def get_discover_categories():
    """Return French top podcasts grouped by category with a 30-minute memory cache."""
    now = time.time()
    cached = CATEGORY_CACHE.get("data")
    cached_time = CATEGORY_CACHE.get("timestamp", 0)
    if cached is not None and (now - cached_time) < 1800:
        return cached

    categories_output = []
    for category in DISCOVER_CATEGORIES:
        genre_id = category["id"]
        genre_name = category["name"]
        try:
            items = fetch_top_podcasts_for_genre(genre_id, limit=8)
        except Exception:
            items = []
        categories_output.append({
            "id": genre_id,
            "name": genre_name,
            "items": items
        })

    CATEGORY_CACHE["data"] = categories_output
    CATEGORY_CACHE["timestamp"] = now
    return categories_output


def get_taste_suggestions(library_items):
    """Build podcast suggestions aligned with the user's saved podcasts."""
    seed_genre = "Histoire"
    if library_items:
        first = library_items[0]
        if first.get("genre"):
            seed_genre = first.get("genre")

    genre_to_id = {
        "history": "1487",
        "histoire": "1487",
        "news": "1489",
        "actualités": "1489",
        "sports": "1545",
        "sport": "1545",
        "society & culture": "1324",
        "arts": "1301",
        "health & fitness": "1512",
        "comedy": "1303",
        "humour": "1303"
    }
    target_id = genre_to_id.get(seed_genre.lower(), "1487")

    saved_ids = set()
    for item in library_items:
        if item.get("id"):
            saved_ids.add(str(item.get("id")))

    suggestions = []
    try:
        top_items = fetch_top_podcasts_for_genre(target_id, limit=10)
        for item in top_items:
            if item["id"] not in saved_ids:
                item["reason"] = "Proche de vos écoutes (" + seed_genre + ")"
                suggestions.append(item)
    except Exception:
        pass

    return suggestions[:8]


def fetch_episodes(feed_url, limit=50):
    """Fetch and parse podcast metadata and episodes from an RSS feed URL."""
    response = requests.get(feed_url, headers=REQUEST_HEADERS, timeout=15)
    response.raise_for_status()
    raw_xml = response.content
    root = ET.fromstring(raw_xml)
    channel = root.find("channel")
    if channel is None:
        raise ValueError("Invalid RSS feed: missing channel element")

    podcast_title = (channel.findtext("title") or "Podcast").strip()
    podcast_author = (
        channel.findtext(f"{{{ITUNES_NS}}}author")
        or channel.findtext("managingEditor")
        or ""
    ).strip()
    podcast_description = clean_html_text(channel.findtext("description") or "")

    podcast_artwork = ""
    itunes_image = channel.find(f"{{{ITUNES_NS}}}image")
    if itunes_image is not None:
        podcast_artwork = itunes_image.attrib.get("href", "")
    if not podcast_artwork:
        image_tag = channel.find("image")
        if image_tag is not None:
            podcast_artwork = image_tag.findtext("url") or ""

    items = channel.findall("item")
    episodes = []
    for index, item in enumerate(items[:limit]):
        enclosure = item.find("enclosure")
        if enclosure is None:
            continue
        audio_url = enclosure.attrib.get("url", "")
        if not audio_url:
            continue

        ep_title = (item.findtext("title") or "Episode").strip()
        pub_date = (item.findtext("pubDate") or "").strip()
        raw_duration = item.findtext(f"{{{ITUNES_NS}}}duration") or ""
        duration_label = format_duration_value(raw_duration)

        raw_desc = (
            item.findtext(f"{{{ITUNES_NS}}}summary")
            or item.findtext("description")
            or ""
        )
        ep_description = clean_html_text(raw_desc)
        if len(ep_description) > 260:
            ep_description = ep_description[:257] + "..."

        ep_artwork = podcast_artwork
        ep_image_tag = item.find(f"{{{ITUNES_NS}}}image")
        if ep_image_tag is not None and ep_image_tag.attrib.get("href"):
            ep_artwork = ep_image_tag.attrib.get("href")

        transcript_tag = item.find(f"{{{PODCAST_NS}}}transcript")
        transcript_url = ""
        if transcript_tag is not None:
            transcript_url = transcript_tag.attrib.get("url", "")

        guid = item.findtext("guid") or audio_url
        episodes.append({
            "id": str(index) + "_" + str(abs(hash(guid)))[:8],
            "title": ep_title,
            "pub_date": pub_date,
            "duration": duration_label,
            "audio_url": audio_url,
            "audio_type": enclosure.attrib.get("type", "audio/mpeg"),
            "description": ep_description,
            "artwork": ep_artwork,
            "transcript_url": transcript_url
        })

    return {
        "podcast": {
            "title": podcast_title,
            "author": podcast_author,
            "description": podcast_description,
            "artwork": podcast_artwork,
            "feed_url": feed_url
        },
        "episodes": episodes
    }
