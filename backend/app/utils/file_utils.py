"""File security and safe manipulation utilities.

Enforces zero-trust handling of user-supplied filenames, paths, and content.
Provides stream-based validation, magic-byte inspection, sandboxed temp folders,
and reliable cleanup routines.
"""

import os
import re
import uuid
import shutil
import logging
from contextlib import contextmanager
from pathlib import Path
from typing import Generator, Set, Optional
from fastapi import UploadFile

from app.core.exceptions import (
    FileValidationError,
    FileSizeExceededError,
    UnsupportedFileTypeError,
    InvalidImageError,
    InvalidPDFError,
)

logger = logging.getLogger(__name__)

# Standard permitted extensions
ALLOWED_EXTENSIONS: Set[str] = {".pdf", ".png", ".jpg", ".jpeg"}

# Magic byte signatures
MAGIC_NUMBERS = {
    ".pdf": [b"%PDF-"],
    ".png": [b"\x89PNG\r\n\x1a\n"],
    ".jpg": [b"\xff\xd8\xff"],
    ".jpeg": [b"\xff\xd8\xff"],
}

# Regex to remove problematic characters from user filenames
SAFE_FILENAME_CHARS = re.compile(r"[^a-zA-Z0-9_\-\.]")


def sanitize_filename(filename: Optional[str]) -> str:
    """Sanitize user-provided filename to prevent path traversal or filesystem poisoning.

    Never constructs paths from user input directly.
    """
    if not filename:
        return "unnamed_file"

    # Remove null bytes and path components
    cleaned = filename.replace("\x00", "").strip()
    cleaned = os.path.basename(cleaned.replace("\\", "/"))

    # Remove dangerous characters, allow only alphanumeric, underscores, hyphens, and periods
    sanitized = SAFE_FILENAME_CHARS.sub("_", cleaned)

    # Prevent hidden files or double dots
    sanitized = re.sub(r"\.{2,}", ".", sanitized).strip("._")

    if not sanitized:
        sanitized = "unnamed_file"

    # Truncate length to avoid OS filename limits
    return sanitized[:100]


def generate_safe_temp_filename(original_filename: Optional[str], prefix: str = "doc_") -> str:
    """Generate a unique, cryptographically random temporary filename.

    Combines a UUIDv4 with a sanitized stem and validated extension.
    """
    sanitized = sanitize_filename(original_filename)
    stem, ext = os.path.splitext(sanitized)
    ext = ext.lower() if ext else ".tmp"

    safe_stem = stem[:30] if stem else "file"
    unique_id = uuid.uuid4().hex[:12]
    return f"{prefix}{unique_id}_{safe_stem}{ext}"


def validate_file_extension(filename: str, allowed_extensions: Set[str] = ALLOWED_EXTENSIONS) -> str:
    """Validate that the file extension is among permitted types."""
    ext = Path(filename).suffix.lower()
    if not ext or ext not in allowed_extensions:
        raise UnsupportedFileTypeError(
            message=f"File extension '{ext or 'unknown'}' is not supported.",
            details={"allowed_extensions": sorted(list(allowed_extensions))},
        )
    return ext


def validate_magic_bytes(header_bytes: bytes, extension: str) -> bool:
    """Verify that file content header matches expected magic numbers for the given extension."""
    ext = extension.lower()
    if ext not in MAGIC_NUMBERS:
        return True  # If not strictly constrained, pass

    signatures = MAGIC_NUMBERS[ext]
    for signature in signatures:
        if header_bytes.startswith(signature):
            return True

    if ext in (".jpg", ".jpeg", ".png"):
        raise InvalidImageError(
            message=f"File content does not match expected image format for extension '{ext}'.",
            details={"extension": ext},
        )
    if ext == ".pdf":
        raise InvalidPDFError(
            message=f"File content does not match expected PDF signature.",
            details={"extension": ext},
        )

    raise FileValidationError(
        message=f"File content does not match the expected format for extension '{ext}'.",
        details={"extension": ext},
    )


def validate_file_size(size_in_bytes: int, max_bytes: int) -> None:
    """Validate that file size does not exceed the allowed threshold."""
    if size_in_bytes > max_bytes:
        max_mb = max_bytes / (1024 * 1024)
        raise FileSizeExceededError(
            message=f"File size ({size_in_bytes / (1024 * 1024):.2f} MB) exceeds maximum allowed size ({max_mb:.0f} MB).",
            details={"size_bytes": size_in_bytes, "max_bytes": max_bytes},
        )


def get_safe_temp_directory(base_temp_dir: Path) -> Path:
    """Create and return an isolated sandboxed subdirectory for a processing job."""
    base_temp_dir = Path(base_temp_dir).resolve()
    base_temp_dir.mkdir(parents=True, exist_ok=True)

    job_id = f"job_{uuid.uuid4().hex}"
    job_dir = (base_temp_dir / job_id).resolve()

    # Safety check against path traversal
    if not str(job_dir).startswith(str(base_temp_dir)):
        raise FileValidationError("Invalid temporary directory path.")

    job_dir.mkdir(parents=True, exist_ok=True)
    return job_dir


async def save_upload_file_securely(
    upload_file: UploadFile,
    target_directory: Path,
    max_bytes: int,
    allowed_extensions: Set[str] = ALLOWED_EXTENSIONS,
) -> Path:
    """Stream and save an uploaded file securely with chunk-based size and header validation.

    Prevents memory exhaustion by avoiding reading entire large files into memory.
    """
    ext = validate_file_extension(upload_file.filename or "", allowed_extensions)
    safe_filename = generate_safe_temp_filename(upload_file.filename, prefix="upload_")
    safe_target_path = (target_directory / safe_filename).resolve()

    # Path traversal check
    if not str(safe_target_path).startswith(str(target_directory.resolve())):
        raise FileValidationError("Potentially malicious file path detected.")

    total_bytes = 0
    chunk_size = 64 * 1024  # 64 KB chunks
    first_chunk = True

    try:
        with open(safe_target_path, "wb") as destination:
            while chunk := await upload_file.read(chunk_size):
                total_bytes += len(chunk)

                if total_bytes > max_bytes:
                    raise FileSizeExceededError(
                        message=f"Upload exceeded maximum size limit of {max_bytes // (1024 * 1024)} MB.",
                        details={"max_bytes": max_bytes, "bytes_read": total_bytes},
                    )

                if first_chunk:
                    validate_magic_bytes(chunk, ext)
                    first_chunk = False

                destination.write(chunk)

        if total_bytes == 0:
            raise FileValidationError("Uploaded file is empty (0 bytes).")

    except Exception:
        # Guarantee no orphan file remains on validation or I/O failure
        cleanup_file(safe_target_path)
        raise

    return safe_target_path


def cleanup_file(file_path: Optional[Path | str]) -> None:
    """Safely remove a temporary file, suppressing non-critical errors."""
    if not file_path:
        return
    try:
        path = Path(file_path)
        if path.exists() and path.is_file():
            path.unlink(missing_ok=True)
            logger.debug(f"Removed temporary file: {path}")
    except Exception as exc:
        logger.warning(f"Failed to clean up temporary file {file_path}: {exc}")


def cleanup_directory(dir_path: Optional[Path | str]) -> None:
    """Safely remove a temporary directory and all its contents."""
    if not dir_path:
        return
    try:
        path = Path(dir_path)
        if path.exists() and path.is_dir():
            shutil.rmtree(path, ignore_errors=True)
            logger.debug(f"Removed temporary directory: {path}")
    except Exception as exc:
        logger.warning(f"Failed to clean up temporary directory {dir_path}: {exc}")


@contextmanager
def temp_file_context(file_path: Path) -> Generator[Path, None, None]:
    """Context manager for temporary file that guarantees removal upon block exit."""
    try:
        yield file_path
    finally:
        cleanup_file(file_path)


@contextmanager
def temp_directory_context(dir_path: Path) -> Generator[Path, None, None]:
    """Context manager for temporary directory that guarantees recursive removal upon block exit."""
    try:
        yield dir_path
    finally:
        cleanup_directory(dir_path)
