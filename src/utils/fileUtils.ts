/**
 * File & Document Utilities for Multi-File Handling
 */

export function normalizeDocFiles(val: string | string[] | undefined | null): string[] {
  if (!val) return [];
  if (Array.isArray(val)) {
    return val.map((s) => String(s).trim()).filter(Boolean);
  }
  if (typeof val === "string") {
    const trimmed = val.trim();
    if (!trimmed) return [];
    if (trimmed.includes(";\n") || trimmed.includes("|||")) {
      return trimmed.split(/[;\n|||]+/).map((s) => s.trim()).filter(Boolean);
    }
    return [trimmed];
  }
  return [];
}

export function formatDocFilesDisplay(val: string | string[] | undefined | null): string {
  const files = normalizeDocFiles(val);
  if (files.length === 0) return "";
  if (files.length === 1) return files[0];
  return `${files[0]} (+${files.length - 1} file lainnya)`;
}

export function formatDocFilesList(val: string | string[] | undefined | null): string {
  const files = normalizeDocFiles(val);
  return files.join(", ");
}

export function addFilesToDoc(
  existing: string | string[] | undefined | null,
  newFileNames: string[]
): string[] {
  const current = normalizeDocFiles(existing);
  const combined = [...current];
  newFileNames.forEach((fn) => {
    const clean = fn.trim();
    if (clean && !combined.includes(clean)) {
      combined.push(clean);
    }
  });
  return combined;
}

export function removeFileFromDoc(
  existing: string | string[] | undefined | null,
  fileToRemove: string
): string[] {
  const current = normalizeDocFiles(existing);
  return current.filter((f) => f !== fileToRemove);
}
