"""
Cloudinary Image URL Exporter for Chai Sutta Bar
Exports all image assets from 3 target folders into separate JSON files and a master JSON.
Never uploads, deletes, overwrites, or exposes API secrets.
"""

import json
import os
import re
import sys
from pathlib import Path
from urllib.parse import urlparse

from dotenv import load_dotenv
import cloudinary
import cloudinary.api
from cloudinary.exceptions import AuthorizationRequired, Error as CloudinaryError, NotAllowed

BASE_DIR = Path(__file__).resolve().parent
OUTPUT_DIR = BASE_DIR / "output"

IMAGE_FORMATS = {
    "jpg", "jpeg", "png", "webp", "gif", "bmp", "tiff", "tif", "svg", "avif", "heic", "ico"
}


def load_config() -> dict:
    load_dotenv(BASE_DIR / ".env")
    cloud_name = (os.getenv("CLOUDINARY_CLOUD_NAME") or "").strip()
    api_key = (os.getenv("CLOUDINARY_API_KEY") or "").strip()
    api_secret = (os.getenv("CLOUDINARY_API_SECRET") or "").strip()

    if not cloud_name or not api_key or not api_secret:
        print("ERROR: Missing Cloudinary credentials in cloudinary-export/.env.")
        print("Please set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.")
        sys.exit(1)

    cloudinary.config(
        cloud_name=cloud_name,
        api_key=api_key,
        api_secret=api_secret,
        secure=True,
    )

    parent_folder = (os.getenv("CLOUDINARY_PARENT_FOLDER") or "chai sutta").strip()
    return {
        "cloud_name": cloud_name,
        "parent_folder": parent_folder,
        "folders": [
            {
                "key": "desktop_video",
                "folder_path": os.getenv("FOLDER_1_PATH", f"{parent_folder}/desktop video").strip(),
                "output_file": "desktop-video-images.json",
            },
            {
                "key": "folder_2",
                "folder_path": os.getenv("FOLDER_2_PATH", f"{parent_folder}/mobile video").strip(),
                "output_file": "folder-2-images.json",
            },
            {
                "key": "folder_3",
                "folder_path": os.getenv("FOLDER_3_PATH", f"{parent_folder}/intro").strip(),
                "output_file": "folder-3-images.json",
            },
        ],
    }


def verify_connection_and_permissions(parent_folder: str) -> None:
    try:
        ping = cloudinary.api.ping()
        if ping.get("status") != "ok":
            raise RuntimeError(f"Unexpected ping response: {ping}")
    except (AuthorizationRequired, CloudinaryError) as exc:
        print(f"AUTHENTICATION ERROR: Could not connect to Cloudinary ({exc}).")
        sys.exit(1)

    try:
        subs = cloudinary.api.subfolders(parent_folder)
        found = [f.get("path") for f in subs.get("folders", [])]
        print(f"Subfolders under '{parent_folder}': {found}")
    except NotAllowed as exc:
        print("\nPERMISSION ERROR (403 NotAllowed):")
        print(f"  {exc}")
        print(
            "\nYour current API key can ping the account, but it lacks Admin API 'read' permission "
            "to list folders and read asset URLs."
        )
        print("How to fix in Cloudinary Console:")
        print("  1. Open Cloudinary Dashboard -> Settings (gear icon) -> Access Keys (or Security -> API Keys).")
        print("  2. Use your Root / Full Admin API Key & Secret (or grant 'Admin API: Read' permission to this key).")
        print("  3. Update CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET in cloudinary-export/.env and re-run:")
        print("     python export_images.py\n")
        sys.exit(2)
    except CloudinaryError as exc:
        print(f"WARNING: Could not list subfolders of '{parent_folder}': {exc}")


def is_valid_url(url: str) -> bool:
    if not isinstance(url, str) or not url.startswith("https://"):
        return False
    parsed = urlparse(url)
    return bool(parsed.scheme == "https" and parsed.netloc and parsed.path)


def fetch_folder_images(folder_path: str) -> list[dict]:
    collected = []
    next_cursor = None

    while True:
        params = {
            "resource_type": "image",
            "max_results": 500,
        }
        if next_cursor:
            params["next_cursor"] = next_cursor

        resp = cloudinary.api.resources_by_asset_folder(folder_path, **params)
        resources = resp.get("resources", [])

        for asset in resources:
            res_type = asset.get("resource_type", "")
            fmt = (asset.get("format") or "").lower()
            if res_type != "image":
                continue
            if fmt and fmt not in IMAGE_FORMATS:
                continue

            public_id = asset.get("public_id", "")
            name = asset.get("display_name") or (public_id.split("/")[-1] if public_id else "")
            secure_url = asset.get("secure_url") or ""

            collected.append(
                {
                    "name": name,
                    "public_id": public_id,
                    "secure_url": secure_url,
                    "format": fmt,
                    "resource_type": res_type,
                }
            )

        next_cursor = resp.get("next_cursor")
        if not next_cursor:
            break

    # Natural numeric sort so desktop_1, desktop_2, ..., desktop_10, ..., desktop_200 stay in exact order
    collected.sort(
        key=lambda item: [
            int(part) if part.isdigit() else part.lower()
            for part in re.split(r"(\d+)", item["name"])
        ]
    )
    return collected


def validate_and_report(folder_results: dict[str, list[dict]]) -> None:
    seen_ids = set()
    duplicates = []
    invalid_urls = []
    total = 0

    print("\n=== CLOUDINARY EXPORT REPORT ===")
    for folder_path, items in folder_results.items():
        count = len(items)
        total += count
        print(f"  - {folder_path}: {count} images")
        for item in items:
            pid = item.get("public_id", "")
            if pid in seen_ids:
                duplicates.append(pid)
            seen_ids.add(pid)
            if not is_valid_url(item.get("secure_url", "")):
                invalid_urls.append(pid or item.get("name"))

    print(f"  Total across 3 folders: {total} images")
    print(f"  Duplicate public_ids: {len(duplicates)}")
    print(f"  Invalid/missing URLs: {len(invalid_urls)}")
    print("================================\n")

    if duplicates:
        raise ValueError(f"Duplicate public_ids detected: {duplicates[:10]}")
    if invalid_urls:
        raise ValueError(f"Invalid URLs detected for: {invalid_urls[:10]}")


def main() -> None:
    cfg = load_config()
    print(f"Connected to Cloudinary cloud: {cfg['cloud_name']}")
    verify_connection_and_permissions(cfg["parent_folder"])

    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    folder_results: dict[str, list[dict]] = {}
    master_list: list[dict] = []

    for target in cfg["folders"]:
        folder_path = target["folder_path"]
        print(f"Fetching images from '{folder_path}'...")
        items = fetch_folder_images(folder_path)
        folder_results[folder_path] = items

        out_path = OUTPUT_DIR / target["output_file"]
        out_path.write_text(json.dumps(items, indent=2), encoding="utf-8")
        print(f"Wrote {len(items)} items -> {out_path}")

        for item in items:
            master_list.append({"folder": folder_path, **item})

    validate_and_report(folder_results)

    master_path = OUTPUT_DIR / "all-cloudinary-images.json"
    master_path.write_text(json.dumps(master_list, indent=2), encoding="utf-8")
    print(f"Wrote master file ({len(master_list)} items) -> {master_path}")


if __name__ == "__main__":
    main()
