"""PDF Optimization business logic service.

Implements real document compression and size reduction using PyMuPDF:
- Resource stream compression and font/image deduplication (garbage collection)
- Image rewriting with resolution downsampling and quality optimization
- Accurate reporting of original vs compressed bytes and reduction ratio
"""

import logging
from pathlib import Path
from typing import Dict, Any
import fitz  # PyMuPDF

from app.core.exceptions import (
    PDFToolkitException,
    InvalidCompressionLevelError,
    CompressionFailedError,
)
from app.services.organization_service import OrganizationService

logger = logging.getLogger(__name__)


class OptimizationService:
    """Service handling PDF compression and optimization."""

    @staticmethod
    def compress_pdf(
        pdf_path: Path,
        output_path: Path,
        compression_level: str = "medium",
    ) -> Dict[str, Any]:
        """Compress and optimize a PDF document.

        Args:
            pdf_path: Path to the input PDF document.
            output_path: Destination path for the optimized PDF.
            compression_level: Optimization intensity ('low', 'medium', 'high').

        Returns:
            Dictionary containing size metrics and output path.
        """
        level = (compression_level or "medium").lower().strip()
        if level not in ("low", "medium", "high"):
            raise InvalidCompressionLevelError(
                message=f"Invalid compression level '{compression_level}'. Must be 'low', 'medium', or 'high'.",
                details={"provided": compression_level, "allowed": ["low", "medium", "high"]},
            )

        original_size = pdf_path.stat().st_size
        doc = OrganizationService.open_pdf_safely(pdf_path)

        try:
            output_path.parent.mkdir(parents=True, exist_ok=True)

            # Apply compression strategies according to level
            if level == "low":
                try:
                    doc.rewrite_images(dpi_threshold=250, dpi_target=200, quality=85)
                except Exception as exc:
                    logger.debug(f"Rewrite images skipped on low compression: {exc}")

                doc.save(
                    str(output_path),
                    garbage=3,
                    deflate=True,
                )

            elif level == "medium":
                try:
                    doc.rewrite_images(dpi_threshold=180, dpi_target=150, quality=75)
                except Exception as exc:
                    logger.debug(f"Rewrite images skipped on medium compression: {exc}")

                doc.save(
                    str(output_path),
                    garbage=4,
                    deflate=True,
                    clean=True,
                    deflate_images=True,
                    deflate_fonts=True,
                )

            else:  # "high"
                try:
                    doc.rewrite_images(dpi_threshold=120, dpi_target=96, quality=60)
                except Exception as exc:
                    logger.debug(f"Rewrite images skipped on high compression: {exc}")

                doc.save(
                    str(output_path),
                    garbage=4,
                    deflate=True,
                    clean=True,
                    deflate_images=True,
                    deflate_fonts=True,
                )

            compressed_size = output_path.stat().st_size
            reduction_bytes = max(0, original_size - compressed_size)
            reduction_pct = (
                round((reduction_bytes / original_size) * 100, 2)
                if original_size > 0
                else 0.0
            )

            logger.info(
                f"Compressed PDF '{pdf_path.name}' ({level}): {original_size} -> {compressed_size} bytes "
                f"({reduction_pct}% reduction)"
            )

            return {
                "original_size": original_size,
                "compressed_size": compressed_size,
                "reduction_bytes": reduction_bytes,
                "reduction_percentage": reduction_pct,
                "output_path": output_path,
            }

        except Exception as exc:
            if isinstance(exc, PDFToolkitException):
                raise
            logger.exception(f"PDF compression failed: {exc}")
            raise CompressionFailedError(
                message=f"Failed to compress PDF: {str(exc)}",
                details={"file": pdf_path.name, "level": level},
            ) from exc
        finally:
            if not doc.is_closed:
                doc.close()
