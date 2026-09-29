import { MAX_FILE_SIZE_BYTES, MAX_FILE_SIZE_MB } from "./constants";

/**
 * Convert bytes into human-readable representation.
 */
export function formatBytes(bytes, decimals = 1) {
  if (!bytes || bytes === 0) return "0 Bytes";
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
}

/**
 * Validate a single file against size and type constraints.
 */
export function validateFile(file, acceptedTypes = ["application/pdf"], maxSizeBytes = MAX_FILE_SIZE_BYTES) {
  if (!file) {
    return { valid: false, error: "No file provided." };
  }

  // Check file size
  if (file.size > maxSizeBytes) {
    return {
      valid: false,
      error: `File "${file.name}" exceeds the maximum limit of ${MAX_FILE_SIZE_MB} MB (${formatBytes(file.size)}).`,
    };
  }

  if (file.size === 0) {
    return {
      valid: false,
      error: `File "${file.name}" is empty (0 bytes).`,
    };
  }

  // Check MIME type and extension
  const extension = `.${file.name.split(".").pop().toLowerCase()}`;
  const isPdf = extension === ".pdf" || file.type === "application/pdf";
  const isImage = [".jpg", ".jpeg", ".png"].includes(extension) || file.type.startsWith("image/");

  let isAllowed = false;
  if (acceptedTypes.includes("application/pdf") && isPdf) {
    isAllowed = true;
  }
  if ((acceptedTypes.includes("image/jpeg") || acceptedTypes.includes("image/png")) && isImage) {
    isAllowed = true;
  }

  if (!isAllowed) {
    const allowedNames = acceptedTypes
      .map((t) => (t === "application/pdf" ? "PDF" : t.replace("image/", "").toUpperCase()))
      .join(", ");
    return {
      valid: false,
      error: `Invalid file format for "${file.name}". Please upload ${allowedNames}.`,
    };
  }

  return { valid: true };
}

/**
 * Validate multiple files according to tool parameters.
 */
export function validateFileList(files, acceptedTypes, maxFiles = 1, existingCount = 0) {
  if (!files || files.length === 0) {
    return { valid: false, error: "Please select at least one file." };
  }

  if (existingCount + files.length > maxFiles) {
    return {
      valid: false,
      error: `This tool supports a maximum of ${maxFiles} file${maxFiles > 1 ? "s" : ""}. You currently have ${existingCount + files.length}.`,
    };
  }

  for (const file of files) {
    const result = validateFile(file, acceptedTypes);
    if (!result.valid) {
      return result;
    }
  }

  return { valid: true };
}
