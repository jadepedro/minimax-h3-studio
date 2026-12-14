"""Resize a finished clip to an exact WxH with ffmpeg (no GPU, no Comfy).

fit modes:
  pad     - keep the whole picture, add black bars where proportions differ (default)
  crop    - fill the frame, cropping the overflow (no bars, no distortion)
  stretch - force WxH, distorting the picture
"""
from __future__ import annotations

import shutil
import subprocess
from pathlib import Path

FITS = ("pad", "crop", "stretch")
MIN_EDGE = 16
MAX_EDGE = 4096


def even(value: int) -> int:
    value = int(value)
    return max(MIN_EDGE, value - (value % 2))


def validate(width, height, fit: str) -> tuple[int, int, str]:
    try:
        w, h = int(width), int(height)
    except (TypeError, ValueError) as exc:
        raise ValueError("Width and height must be whole numbers") from exc
    if not (MIN_EDGE <= w <= MAX_EDGE and MIN_EDGE <= h <= MAX_EDGE):
        raise ValueError(f"Width and height must be between {MIN_EDGE} and {MAX_EDGE} px")
    if fit not in FITS:
        raise ValueError(f"fit must be one of: {', '.join(FITS)}")
    return even(w), even(h), fit


def filter_graph(width: int, height: int, fit: str) -> str:
    w, h = width, height
    if fit == "stretch":
        return f"scale={w}:{h}:flags=lanczos,setsar=1"
    if fit == "crop":
        return (f"scale={w}:{h}:force_original_aspect_ratio=increase:flags=lanczos,"
                f"crop={w}:{h},setsar=1")
    return (f"scale={w}:{h}:force_original_aspect_ratio=decrease:flags=lanczos,"
            f"pad={w}:{h}:(ow-iw)/2:(oh-ih)/2:black,setsar=1")


def ffmpeg_exe() -> str:
    exe = shutil.which("ffmpeg")
    if not exe:
        raise RuntimeError("ffmpeg not found (Pinokio PATH / conda)")
    return exe


def run(cmd: list[str]) -> None:
    result = subprocess.run(cmd, capture_output=True, text=True)
    if result.returncode != 0 or not Path(cmd[-1]).is_file():
        raise RuntimeError("ffmpeg resize failed: " + (result.stderr or "")[-300:])


def build_cmd(ffmpeg: str, src, dest, width: int, height: int, fit: str) -> list[str]:
    return [
        ffmpeg, "-y", "-i", str(src),
        "-vf", filter_graph(width, height, fit),
        "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p",
        "-movflags", "+faststart",
        "-c:a", "copy",
        str(dest),
    ]
