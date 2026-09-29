"""Centralized application exception hierarchy for PDF Toolkit.

All custom domain exceptions inherit from PDFToolkitException, enabling
consistent error handling, logging, and sanitized API responses.
"""

from typing import Any, Dict, Optional


class PDFToolkitException(Exception):
    """Base exception class for all PDF Toolkit domain errors."""

    def __init__(
        self,
        message: str,
        status_code: int = 500,
        error_code: str = "INTERNAL_ERROR",
        details: Optional[Dict[str, Any]] = None,
    ) -> None:
        super().__init__(message)
        self.message = message
        self.status_code = status_code
        self.error_code = error_code
        self.details = details or {}


class FileValidationError(PDFToolkitException):
    """Raised when an uploaded file fails format or integrity validation."""

    def __init__(
        self,
        message: str = "The uploaded file is invalid or corrupted.",
        details: Optional[Dict[str, Any]] = None,
    ) -> None:
        super().__init__(
            message=message,
            status_code=400,
            error_code="FILE_VALIDATION_ERROR",
            details=details,
        )


class FileSizeExceededError(PDFToolkitException):
    """Raised when an uploaded file exceeds the configured maximum size limit."""

    def __init__(
        self,
        message: str = "File size exceeds the allowed limit.",
        error_code: str = "FILE_TOO_LARGE",
        details: Optional[Dict[str, Any]] = None,
    ) -> None:
        super().__init__(
            message=message,
            status_code=413,
            error_code=error_code,
            details=details,
        )


FileTooLargeError = FileSizeExceededError


class InvalidImageError(FileValidationError):
    """Raised when an uploaded file is not a valid image or is corrupted."""

    def __init__(
        self,
        message: str = "The uploaded file is not a valid image or is corrupted.",
        details: Optional[Dict[str, Any]] = None,
    ) -> None:
        super().__init__(
            message=message,
            details=details,
        )
        self.error_code = "INVALID_IMAGE"


class UnsupportedFormatError(PDFToolkitException):
    """Raised when a file or conversion format is not supported."""

    def __init__(
        self,
        message: str = "The specified format is not supported.",
        details: Optional[Dict[str, Any]] = None,
    ) -> None:
        super().__init__(
            message=message,
            status_code=400,
            error_code="UNSUPPORTED_FORMAT",
            details=details,
        )


class ConversionFailedError(PDFToolkitException):
    """Raised when a document conversion process fails."""

    def __init__(
        self,
        message: str = "Document conversion failed.",
        details: Optional[Dict[str, Any]] = None,
    ) -> None:
        super().__init__(
            message=message,
            status_code=500,
            error_code="CONVERSION_FAILED",
            details=details,
        )


class NoExtractableTextError(PDFToolkitException):
    """Raised when a PDF contains no extractable text content."""

    def __init__(
        self,
        message: str = "No extractable text was found in this PDF. This may be a scanned document. Use OCR PDF for scanned documents.",
        details: Optional[Dict[str, Any]] = None,
    ) -> None:
        super().__init__(
            message=message,
            status_code=400,
            error_code="NO_EXTRACTABLE_TEXT",
            details=details,
        )


class UnsupportedFileTypeError(PDFToolkitException):
    """Raised when a file type is not supported by the operation."""

    def __init__(
        self,
        message: str = "The provided file type is not supported.",
        details: Optional[Dict[str, Any]] = None,
    ) -> None:
        super().__init__(
            message=message,
            status_code=415,
            error_code="UNSUPPORTED_FILE_TYPE",
            details=details,
        )


class ResourceNotFoundError(PDFToolkitException):
    """Raised when a requested resource (e.g. temporary file) is not found."""

    def __init__(
        self,
        message: str = "The requested resource was not found.",
        details: Optional[Dict[str, Any]] = None,
    ) -> None:
        super().__init__(
            message=message,
            status_code=404,
            error_code="NOT_FOUND",
            details=details,
        )


class FileProcessingError(PDFToolkitException):
    """Raised when a PDF or image processing operation fails."""

    def __init__(
        self,
        message: str = "An error occurred while processing the file.",
        details: Optional[Dict[str, Any]] = None,
    ) -> None:
        super().__init__(
            message=message,
            status_code=500,
            error_code="PDF_PROCESSING_ERROR",
            details=details,
        )


class PDFPasswordRequiredError(PDFToolkitException):
    """Raised when a PDF is password protected and cannot be opened without authentication."""

    def __init__(
        self,
        message: str = "This PDF is password protected.",
        details: Optional[Dict[str, Any]] = None,
    ) -> None:
        super().__init__(
            message=message,
            status_code=400,
            error_code="PDF_PASSWORD_REQUIRED",
            details=details,
        )


class InvalidPDFError(FileValidationError):
    """Raised when an uploaded document is not a valid PDF or has corrupt structural data."""

    def __init__(
        self,
        message: str = "The uploaded file is not a valid PDF or is corrupted.",
        details: Optional[Dict[str, Any]] = None,
    ) -> None:
        super().__init__(
            message=message,
            details=details,
        )
        self.error_code = "INVALID_PDF"


class InvalidPageRangeError(PDFToolkitException):
    """Raised when a page range or selection string has invalid syntax."""

    def __init__(
        self,
        message: str = "Invalid page range specification.",
        details: Optional[Dict[str, Any]] = None,
    ) -> None:
        super().__init__(
            message=message,
            status_code=400,
            error_code="INVALID_PAGE_RANGE",
            details=details,
        )


class PageOutOfRangeError(PDFToolkitException):
    """Raised when requested pages exceed the document's total page count."""

    def __init__(
        self,
        message: str = "One or more specified pages are outside the document page count.",
        details: Optional[Dict[str, Any]] = None,
    ) -> None:
        super().__init__(
            message=message,
            status_code=400,
            error_code="PAGE_OUT_OF_RANGE",
            details=details,
        )


class NoPagesSelectedError(PDFToolkitException):
    """Raised when an operation requires page selection but none was provided."""

    def __init__(
        self,
        message: str = "No pages were selected for this operation.",
        details: Optional[Dict[str, Any]] = None,
    ) -> None:
        super().__init__(
            message=message,
            status_code=400,
            error_code="NO_PAGES_SELECTED",
            details=details,
        )


class CannotDeleteAllPagesError(PDFToolkitException):
    """Raised when a delete operation attempts to delete all pages from a PDF."""

    def __init__(
        self,
        message: str = "Cannot delete all pages. At least one page must remain in the PDF.",
        details: Optional[Dict[str, Any]] = None,
    ) -> None:
        super().__init__(
            message=message,
            status_code=400,
            error_code="CANNOT_DELETE_ALL_PAGES",
            details=details,
        )


class InvalidWatermarkError(PDFToolkitException):
    """Raised when watermark content (text or image) is invalid or missing."""

    def __init__(
        self,
        message: str = "Invalid watermark specification.",
        details: Optional[Dict[str, Any]] = None,
    ) -> None:
        super().__init__(
            message=message,
            status_code=400,
            error_code="INVALID_WATERMARK",
            details=details,
        )


class InvalidPositionError(PDFToolkitException):
    """Raised when an invalid position is specified for watermark or page numbers."""

    def __init__(
        self,
        message: str = "Invalid position specified.",
        details: Optional[Dict[str, Any]] = None,
    ) -> None:
        super().__init__(
            message=message,
            status_code=400,
            error_code="INVALID_POSITION",
            details=details,
        )


class InvalidCompressionLevelError(PDFToolkitException):
    """Raised when an invalid compression level is requested."""

    def __init__(
        self,
        message: str = "Invalid compression level. Must be 'low', 'medium', or 'high'.",
        details: Optional[Dict[str, Any]] = None,
    ) -> None:
        super().__init__(
            message=message,
            status_code=400,
            error_code="INVALID_COMPRESSION_LEVEL",
            details=details,
        )


class CompressionFailedError(PDFToolkitException):
    """Raised when a document compression process fails."""

    def __init__(
        self,
        message: str = "Document compression failed.",
        details: Optional[Dict[str, Any]] = None,
    ) -> None:
        super().__init__(
            message=message,
            status_code=500,
            error_code="COMPRESSION_FAILED",
            details=details,
        )


class WatermarkFailedError(PDFToolkitException):
    """Raised when applying a watermark fails."""

    def __init__(
        self,
        message: str = "Failed to apply watermark.",
        details: Optional[Dict[str, Any]] = None,
    ) -> None:
        super().__init__(
            message=message,
            status_code=500,
            error_code="WATERMARK_FAILED",
            details=details,
        )


class MetadataReadFailedError(PDFToolkitException):
    """Raised when reading PDF metadata fails."""

    def __init__(
        self,
        message: str = "Failed to read PDF metadata.",
        details: Optional[Dict[str, Any]] = None,
    ) -> None:
        super().__init__(
            message=message,
            status_code=500,
            error_code="METADATA_READ_FAILED",
            details=details,
        )


class ComparisonFailedError(PDFToolkitException):
    """Raised when PDF comparison fails."""

    def __init__(
        self,
        message: str = "PDF comparison failed.",
        details: Optional[Dict[str, Any]] = None,
    ) -> None:
        super().__init__(
            message=message,
            status_code=500,
            error_code="COMPARISON_FAILED",
            details=details,
        )


class InvalidPasswordError(PDFToolkitException):
    """Raised when an incorrect password is provided to decrypt or unlock a PDF."""

    def __init__(
        self,
        message: str = "The provided password is incorrect. Unable to decrypt document.",
        details: Optional[Dict[str, Any]] = None,
    ) -> None:
        super().__init__(
            message=message,
            status_code=400,
            error_code="INVALID_PASSWORD",
            details=details,
        )


class PasswordMismatchError(PDFToolkitException):
    """Raised when password confirmation does not match or password is empty."""

    def __init__(
        self,
        message: str = "Passwords do not match or password is empty.",
        details: Optional[Dict[str, Any]] = None,
    ) -> None:
        super().__init__(
            message=message,
            status_code=400,
            error_code="PASSWORD_MISMATCH",
            details=details,
        )


class OCREngineUnavailableError(PDFToolkitException):
    """Raised when the OCR engine or language data is unavailable."""

    def __init__(
        self,
        message: str = "OCR engine is currently unavailable in the execution environment.",
        details: Optional[Dict[str, Any]] = None,
    ) -> None:
        super().__init__(
            message=message,
            status_code=500,
            error_code="OCR_ENGINE_UNAVAILABLE",
            details=details,
        )


class OCRFailedError(PDFToolkitException):
    """Raised when an optical character recognition operation fails."""

    def __init__(
        self,
        message: str = "Failed to perform optical character recognition on document.",
        details: Optional[Dict[str, Any]] = None,
    ) -> None:
        super().__init__(
            message=message,
            status_code=500,
            error_code="OCR_FAILED",
            details=details,
        )


class NoOCRTextFoundError(PDFToolkitException):
    """Raised when OCR completes but no recognizable text was detected."""

    def __init__(
        self,
        message: str = "No recognizable text was found in the document during OCR processing.",
        details: Optional[Dict[str, Any]] = None,
    ) -> None:
        super().__init__(
            message=message,
            status_code=400,
            error_code="NO_OCR_TEXT_FOUND",
            details=details,
        )


class HTMLConversionFailedError(PDFToolkitException):
    """Raised when converting PDF to HTML fails."""

    def __init__(
        self,
        message: str = "Failed to convert PDF document to HTML.",
        details: Optional[Dict[str, Any]] = None,
    ) -> None:
        super().__init__(
            message=message,
            status_code=500,
            error_code="HTML_CONVERSION_FAILED",
            details=details,
        )


class MarkdownConversionFailedError(PDFToolkitException):
    """Raised when converting PDF to Markdown fails."""

    def __init__(
        self,
        message: str = "Failed to convert PDF document to Markdown.",
        details: Optional[Dict[str, Any]] = None,
    ) -> None:
        super().__init__(
            message=message,
            status_code=500,
            error_code="MARKDOWN_CONVERSION_FAILED",
            details=details,
        )


class TextInsertionFailedError(PDFToolkitException):
    """Raised when inserting text into a PDF document fails."""

    def __init__(
        self,
        message: str = "Failed to insert text onto PDF page.",
        details: Optional[Dict[str, Any]] = None,
    ) -> None:
        super().__init__(
            message=message,
            status_code=500,
            error_code="TEXT_INSERTION_FAILED",
            details=details,
        )


class ImageInsertionFailedError(PDFToolkitException):
    """Raised when embedding an image into a PDF document fails."""

    def __init__(
        self,
        message: str = "Failed to embed image onto PDF page.",
        details: Optional[Dict[str, Any]] = None,
    ) -> None:
        super().__init__(
            message=message,
            status_code=500,
            error_code="IMAGE_INSERTION_FAILED",
            details=details,
        )


