#!/usr/bin/env python3
"""Unit tests for tools/drift_check.py"""

from __future__ import annotations

import hashlib
import io
import json
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "tools"))
import drift_check  # noqa: E402


def write_file(path: Path, content: str) -> None:
    path.write_text(content, encoding="utf-8")


def sha256_of(content: str) -> str:
    return hashlib.sha256(content.encode("utf-8")).hexdigest()


class DriftCheckTestCase(unittest.TestCase):
    def run_drift(
        self,
        target_dir: str,
        manifest: dict,
        extra_args=None,
        state_file: str | None = None,
    ):
        manifest_path = Path(target_dir) / "manifest.json"
        write_file(manifest_path, json.dumps({"files": manifest}))
        args = ["--target-dir", target_dir, "--manifest", str(manifest_path)]
        if extra_args:
            args.extend(extra_args)
        if state_file:
            args.extend(["--state-file", state_file])

        old_argv = sys.argv
        sys.argv = ["drift_check"] + args
        old_stdout = sys.stdout
        sys.stdout = io.StringIO()
        try:
            code = drift_check.main()
            output = sys.stdout.getvalue()
        finally:
            sys.argv = old_argv
            sys.stdout = old_stdout
        return code, output

    def test_clean_directory(self):
        with tempfile.TemporaryDirectory() as td:
            td = Path(td)
            write_file(td / "a.py", "print(1)\n")
            manifest = {"a.py": sha256_of("print(1)\n")}
            code, output = self.run_drift(str(td), manifest)
            data = json.loads(output)
            self.assertEqual(code, 0)
            self.assertEqual(data["status"], "clean")
            self.assertFalse(data["changed"])

    def test_modified_file(self):
        with tempfile.TemporaryDirectory() as td:
            td = Path(td)
            write_file(td / "a.py", "print(2)\n")
            manifest = {"a.py": sha256_of("print(1)\n")}
            code, output = self.run_drift(str(td), manifest)
            data = json.loads(output)
            self.assertEqual(code, 2)
            self.assertEqual(data["status"], "drift")
            self.assertTrue(data["changed"])
            self.assertEqual(len(data["drift"]["modified"]), 1)
            self.assertEqual(data["drift"]["modified"][0]["file"], "a.py")

    def test_missing_file(self):
        with tempfile.TemporaryDirectory() as td:
            td = Path(td)
            write_file(td / "a.py", "print(1)\n")
            manifest = {
                "a.py": sha256_of("print(1)\n"),
                "b.py": "deadbeefdeadbeef",
            }
            code, output = self.run_drift(str(td), manifest)
            data = json.loads(output)
            self.assertEqual(code, 2)
            self.assertIn("b.py", data["drift"]["missing"])

    def test_unexpected_py_file(self):
        with tempfile.TemporaryDirectory() as td:
            td = Path(td)
            write_file(td / "a.py", "print(1)\n")
            write_file(td / "extra.py", "print(99)\n")
            manifest = {"a.py": sha256_of("print(1)\n")}
            code, output = self.run_drift(str(td), manifest)
            data = json.loads(output)
            self.assertEqual(code, 2)
            self.assertIn("extra.py", data["drift"]["unexpected_files"])

    def test_unexpected_subdirectory(self):
        with tempfile.TemporaryDirectory() as td:
            td = Path(td)
            write_file(td / "a.py", "print(1)\n")
            (td / "good_dir").mkdir()
            (td / "bad_dir").mkdir()
            manifest = {"a.py": sha256_of("print(1)\n")}
            code, output = self.run_drift(
                str(td), manifest, extra_args=["--allowed-subdirs", "good_dir"]
            )
            data = json.loads(output)
            self.assertEqual(code, 2)
            self.assertIn("bad_dir", data["drift"]["unexpected_subdirs"])
            self.assertNotIn("good_dir", data["drift"]["unexpected_subdirs"])

    def test_deduplication_repeated_runs(self):
        with tempfile.TemporaryDirectory() as td:
            td = Path(td)
            state_file = str(td / "state.json")
            write_file(td / "a.py", "print(2)\n")
            manifest = {"a.py": sha256_of("print(1)\n")}

            code1, out1 = self.run_drift(str(td), manifest, state_file=state_file)
            self.assertEqual(code1, 2)
            data1 = json.loads(out1)
            self.assertTrue(data1["changed"])

            code2, out2 = self.run_drift(str(td), manifest, state_file=state_file)
            self.assertEqual(code2, 0)
            data2 = json.loads(out2)
            self.assertFalse(data2["changed"])
            self.assertEqual(data2["status"], "drift")

    def test_cleared_state_transition(self):
        with tempfile.TemporaryDirectory() as td:
            td = Path(td)
            state_file = str(td / "state.json")
            write_file(td / "a.py", "print(2)\n")
            manifest = {"a.py": sha256_of("print(1)\n")}

            code1, _ = self.run_drift(str(td), manifest, state_file=state_file)
            self.assertEqual(code1, 2)

            write_file(td / "a.py", "print(1)\n")
            code2, out2 = self.run_drift(str(td), manifest, state_file=state_file)
            self.assertEqual(code2, 0)
            data2 = json.loads(out2)
            self.assertEqual(data2["status"], "cleared")
            self.assertTrue(data2["changed"])


if __name__ == "__main__":
    unittest.main()
