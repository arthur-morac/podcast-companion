import os
import requests


def get_supabase_url():
    """Return the configured Supabase project URL without trailing slash."""
    raw_url = os.environ.get("SUPABASE_URL", "").strip()
    return raw_url.rstrip("/")


def get_supabase_secret_key():
    """Return the configured Supabase server-side secret key."""
    secret_key = os.environ.get("SUPABASE_SECRET_KEY", "").strip()
    if secret_key:
        return secret_key
    legacy_key = os.environ.get("SUPABASE_SERVICE_ROLE_KEY", "").strip()
    return legacy_key


def is_supabase_configured():
    """Return True when both Supabase URL and server secret key are set."""
    url = get_supabase_url()
    key = get_supabase_secret_key()
    return bool(url and key)


def build_headers(prefer_value=None):
    """Build HTTP headers required by the Supabase REST API."""
    secret_key = get_supabase_secret_key()
    headers = {
        "apikey": secret_key,
        "Content-Type": "application/json"
    }
    if secret_key and not secret_key.startswith("sb_"):
        headers["Authorization"] = "Bearer " + secret_key
    if prefer_value:
        headers["Prefer"] = prefer_value
    return headers


def select_rows(table_name, query_params=None):
    """Fetch rows from a Supabase table via PostgREST."""
    base_url = get_supabase_url()
    endpoint = base_url + "/rest/v1/" + table_name
    headers = build_headers()
    params = query_params or {}
    response = requests.get(endpoint, headers=headers, params=params, timeout=15)
    response.raise_for_status()
    return response.json()


def insert_row(table_name, row_dict):
    """Insert a single row and return the saved record."""
    base_url = get_supabase_url()
    endpoint = base_url + "/rest/v1/" + table_name
    headers = build_headers("return=representation")
    response = requests.post(endpoint, headers=headers, json=row_dict, timeout=15)
    response.raise_for_status()
    rows = response.json()
    if rows:
        return rows[0]
    return row_dict


def upsert_row(table_name, row_dict, on_conflict=None):
    """Insert or update a row by conflict column and return the saved record."""
    base_url = get_supabase_url()
    endpoint = base_url + "/rest/v1/" + table_name
    headers = build_headers("resolution=merge-duplicates,return=representation")
    params = {}
    if on_conflict:
        params["on_conflict"] = on_conflict
    response = requests.post(endpoint, headers=headers, params=params, json=row_dict, timeout=15)
    response.raise_for_status()
    rows = response.json()
    if rows:
        return rows[0]
    return row_dict


def update_rows(table_name, match_params, update_dict):
    """Update matching rows and return the updated records."""
    base_url = get_supabase_url()
    endpoint = base_url + "/rest/v1/" + table_name
    headers = build_headers("return=representation")
    response = requests.patch(endpoint, headers=headers, params=match_params, json=update_dict, timeout=15)
    response.raise_for_status()
    return response.json()


def delete_rows(table_name, match_params):
    """Delete matching rows and return the deleted records."""
    base_url = get_supabase_url()
    endpoint = base_url + "/rest/v1/" + table_name
    headers = build_headers("return=representation")
    response = requests.delete(endpoint, headers=headers, params=match_params, timeout=15)
    response.raise_for_status()
    return response.json()
