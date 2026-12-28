#!/usr/bin/env python3
"""Standalone file-integrity drift checker (standard library only)."""

from __future__ import annotations

import argparse
import hashlib
import json
import sys
from pathlib import Path
from typing import Optional


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def short_hash(value: str) -> str:
    return value[:12]


def is_env_file(path: Path) -> bool:
    name = path.name
    return name == ".env" or name.endswith(".env")


def load_manifest(path: Path) -> dict[str, str]:
    with open(path, "r", encoding="utf-8") as f:
        data = json.load(f)
    return data.get("files", {})


def build_report(
    target_dir: Path,
    manifest: dict[str, str],
    allowed_subdirs: Optional[list[str]],
) -> dict:
    modified: list[dict] = []
    missing: list[str] = []
    unexpected_files: list[str] = []
    unexpected_subdirs: list[str] = []

    manifest_files = set(manifest.keys())

    for rel_path, expected_hash in manifest.items():
        if is_env_file(Path(rel_path)):
            continue
        full_path = target_dir / rel_path
        if not full_path.is_file():
            missing.append(rel_path)
            continue
        actual_hash = sha256_file(full_path)
        if actual_hash != expected_hash:
            modified.append({
                "file": rel_path,
                "expected": short_hash(expected_hash),
                "actual": short_hash(actual_hash),
            })

    for entry in target_dir.iterdir():
        if entry.is_file() and entry.suffix == ".py" and not is_env_file(entry):
            if entry.name not in manifest_files:
                unexpected_files.append(entry.name)

    if allowed_subdirs is not None:
        allowed = set(allowed_subdirs)
        for entry in target_dir.iterdir():
            if (
                entry.is_dir()
                and not entry.name.startswith(".")
                and entry.name not in allowed
            ):
                unexpected_subdirs.append(entry.name)

    return {
        "modified": modified,
        "missing": missing,
        "unexpected_files": unexpected_files,
        "unexpected_subdirs": unexpected_subdirs,
    }


def report_fingerprint(report: dict) -> str:
    return hashlib.sha256(
        json.dumps(report, sort_keys=True).encode("utf-8")
    ).hexdigest()


def is_clean(report: dict) -> bool:
    return all(not report[key] for key in report)


def main(argv: Optional[list[str]] = None) -> int:
    parser = argparse.ArgumentParser(description="File-integrity drift checker")
    parser.add_argument("--target-dir", required=True)
    parser.add_argument("--manifest", required=True)
    parser.add_argument("--state-file", default=None)
    parser.add_argument("--allowed-subdirs", default=None)
    args = parser.parse_args(argv)

    target_dir = Path(args.target_dir)
    manifest_path = Path(args.manifest)
    state_path = Path(args.state_file) if args.state_file else None
    allowed_subdirs = (
        [s.strip() for s in args.allowed_subdirs.split(",") if s.strip()]
        if args.allowed_subdirs
        else None
    )

    manifest = load_manifest(manifest_path)
    report = build_report(target_dir, manifest, allowed_subdirs)
    fp = report_fingerprint(report)

    prev_fp: Optional[str] = None
    prev_report: Optional[dict] = None
    if state_path is not None and state_path.is_file():
        try:
            with open(state_path, "r", encoding="utf-8") as f:
                state = json.load(f)
            prev_fp = state.get("fingerprint")
            prev_report = state.get("report")
        except (json.JSONDecodeError, OSError):
            prev_fp = None
            prev_report = None

    changed = False
    status = "clean"

    if prev_fp == fp:
        if is_clean(report):
            status = "clean"
        else:
            status = "drift"
    else:
        if is_clean(report):
            if prev_report is not None and not is_clean(prev_report):
                status = "cleared"
                changed = True
            else:
                status = "clean"
        else:
            status = "drift"
            changed = True

    output: dict = {"status": status, "changed": changed}
    if not is_clean(report):
        output["drift"] = report

    print(json.dumps(output))

    if state_path is not None and (changed or prev_fp is None):
        with open(state_path, "w", encoding="utf-8") as f:
            json.dump({"fingerprint": fp, "report": report}, f, indent=2)

    if status == "drift" and changed:
        return 2
    return 0


if __name__ == "__main__":
    sys.exit(main())
