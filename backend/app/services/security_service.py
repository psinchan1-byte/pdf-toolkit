"""Service layer handling PDF security operations: Protect and Unlock.

Provides robust encryption (AES-256) and decryption while strictly adhering to:
- Zero-leakage password safety (passwords are never logged, stored, or echoed in errors).
- Validated password confirmation.
- Controlled domain errors for authentication failures.
"""

import logging
from pathlib import Path
from typing import Optional
import fitz  # PyMuPDF

from app.core.exceptions import (
    PDFToolkitException,
    InvalidPDFError,
    PDFPasswordRequiredError,
    InvalidPasswordError,
    PasswordMismatchError,
    FileProcessingError,
)

logger = logging.getLogger(__name__)


class SecurityService:
    """Service providing encryption and decryption for PDF files."""

    def protect_pdf(
        self,
        pdf_path: Path,
        output_path: Path,
        password: str,
        confirm_password: str,
    ) -> Path:
        """Encrypt a PDF document with AES-256 user and owner password protection.

        Args:
            pdf_path: Path to the unencrypted source PDF file.
            output_path: Destination path for the protected PDF file.
            password: User password required to open the document.
            confirm_password: Password confirmation string.

        Returns:
            Path to the newly protected PDF file.

        Raises:
            PasswordMismatchError: If passwords do not match or are empty.
            PDFPasswordRequiredError: If document is already password protected.
            InvalidPDFError: If input is corrupt or not a valid PDF.
            FileProcessingError: If encryption fails.
        """
        # 1. Validate password integrity
        if not password or not str(password).strip():
            raise InvalidPasswordError("Password cannot be empty.")
        if password != confirm_password:
            raise PasswordMismatchError("The password and confirmation password do not match.")

        # 2. Open document and inspect encryption status
        try:
            doc = fitz.open(pdf_path)
        except Exception as exc:
            logger.warning(f"Failed to open PDF for encryption '{pdf_path.name}': {exc}")
            raise InvalidPDFError(
                message="The uploaded file is not a valid PDF or is corrupted.",
                details={"file": pdf_path.name},
            ) from exc

        try:
            if doc.is_encrypted:
                raise PDFPasswordRequiredError(
                    message="This PDF document is already password protected.",
                    details={"file": pdf_path.name},
                )

            # 3. Save with AES-256 encryption
            doc.save(
                output_path,
                encryption=fitz.PDF_ENCRYPT_AES_256,
                user_pw=password,
                owner_pw=password,
                permissions=fitz.PDF_PERM_ACCESSIBILITY | fitz.PDF_PERM_PRINT | fitz.PDF_PERM_COPY,
                deflate=True,
            )
            # Log security event WITHOUT password
            logger.info(f"Encrypted and protected PDF '{pdf_path.name}' -> '{output_path.name}'")
            return output_path

        except PDFToolkitException:
            raise
        except Exception as exc:
            logger.exception(f"Unexpected error while protecting PDF '{pdf_path.name}': {exc}")
            raise FileProcessingError(
                message="Failed to encrypt and protect PDF document.",
                details={"file": pdf_path.name},
            ) from exc
        finally:
            if not doc.is_closed:
                doc.close()

    def unlock_pdf(
        self,
        pdf_path: Path,
        output_path: Path,
        password: str,
    ) -> Path:
        """Decrypt a password-protected PDF document and generate an unencrypted copy.

        Args:
            pdf_path: Path to the encrypted PDF file.
            output_path: Destination path for the decrypted PDF file.
            password: User or owner password for authentication.

        Returns:
            Path to the unlocked PDF file.

        Raises:
            InvalidPasswordError: If the password is empty or authentication fails.
            InvalidPDFError: If input is corrupt or not a valid PDF.
            FileProcessingError: If decryption fails.
        """
        if not password or not str(password).strip():
            raise InvalidPasswordError("A valid password must be provided to unlock the document.")

        try:
            doc = fitz.open(pdf_path)
        except Exception as exc:
            logger.warning(f"Failed to open PDF for unlocking '{pdf_path.name}': {exc}")
            raise InvalidPDFError(
                message="The uploaded file is not a valid PDF or is corrupted.",
                details={"file": pdf_path.name},
            ) from exc

        try:
            # If not encrypted, save standard decrypted copy
            if not doc.is_encrypted:
                doc.save(output_path, encryption=fitz.PDF_ENCRYPT_NONE, deflate=True)
                logger.info(f"PDF '{pdf_path.name}' was not encrypted. Saved clean copy.")
                return output_path

            # Authenticate with provided password
            auth_status = doc.authenticate(password)
            if auth_status <= 0:
                # Never log or expose the attempted password
                logger.warning(f"Failed password authentication for protected PDF '{pdf_path.name}'")
                raise InvalidPasswordError(
                    message="The provided password is incorrect. Unable to unlock document.",
                    details={"file": pdf_path.name},
                )

            # Save decrypted output
            doc.save(
                output_path,
                encryption=fitz.PDF_ENCRYPT_NONE,
                deflate=True,
            )
            logger.info(f"Successfully unlocked and decrypted PDF '{pdf_path.name}' -> '{output_path.name}'")
            return output_path

        except PDFToolkitException:
            raise
        except Exception as exc:
            logger.exception(f"Unexpected error while unlocking PDF '{pdf_path.name}': {exc}")
            raise FileProcessingError(
                message="Failed to unlock and decrypt PDF document.",
                details={"file": pdf_path.name},
            ) from exc
        finally:
            if not doc.is_closed:
                doc.close()
