/**
 * Personal Library — File system operations (F011)
 *
 * Round 191 — expo-file-system wrapper.
 *
 * PDFs are copied into documentDirectory/library/ so they survive
 * app updates and are excluded from iCloud/Google Drive backup
 * (expo-file-system documentDirectory is marked noBackup by default).
 *
 * Copyright safety: files stay on-device only. No network calls here.
 *
 * F250 — no action verbs.
 */

import * as FileSystem from 'expo-file-system/legacy';

// ---------------------------------------------------------------------------
// Directory helpers
// ---------------------------------------------------------------------------

const LIBRARY_DIR = `${FileSystem.documentDirectory ?? ''}library/`;

/** Ensure the library directory exists before any file operation. */
async function ensureLibraryDir(): Promise<void> {
  const info = await FileSystem.getInfoAsync(LIBRARY_DIR);
  if (!info.exists) {
    await FileSystem.makeDirectoryAsync(LIBRARY_DIR, { intermediates: true });
  }
}

// ---------------------------------------------------------------------------
// UUID helper (same pattern as rounds/store.ts)
// ---------------------------------------------------------------------------

function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Copy a picked PDF into the library sandbox.
 *
 * @param sourceUri - The URI returned by DocumentPicker (content:// or file://)
 * @param filename  - Original filename (used for display only, not for storage path)
 * @returns { localUri, fileSize } on success
 * @throws Error if the copy fails
 */
export async function importPdf(
  sourceUri: string,
  _filename: string,
): Promise<{ localUri: string; fileSize: number }> {
  await ensureLibraryDir();
  const destFilename = `${generateId()}.pdf`;
  const destUri = `${LIBRARY_DIR}${destFilename}`;

  await FileSystem.copyAsync({ from: sourceUri, to: destUri });

  const info = await FileSystem.getInfoAsync(destUri);
  if (!info.exists) {
    throw new Error('PDF 파일 복사 후 파일을 찾을 수 없습니다');
  }

  const fileSize = info.size ?? 0;
  return { localUri: destUri, fileSize };
}

/**
 * Delete a PDF from the library sandbox.
 * Silently ignores "not found" errors so callers can safely call
 * this even if the file was already removed.
 *
 * @param localUri - The file:// URI stored in LibraryEntry.localUri
 */
export async function deletePdf(localUri: string): Promise<void> {
  try {
    const info = await FileSystem.getInfoAsync(localUri);
    if (info.exists) {
      await FileSystem.deleteAsync(localUri, { idempotent: true });
    }
  } catch {
    // Silently ignore — file may already be absent
  }
}

/**
 * Calculate total size of all files in the library directory.
 * Used by the Settings screen to display "라이브러리 크기: 24MB".
 *
 * @returns Total size in bytes (0 if directory is missing or empty)
 */
export async function getTotalLibrarySize(): Promise<number> {
  try {
    const info = await FileSystem.getInfoAsync(LIBRARY_DIR);
    if (!info.exists) return 0;

    const files = await FileSystem.readDirectoryAsync(LIBRARY_DIR);
    let total = 0;
    for (const file of files) {
      const fileInfo = await FileSystem.getInfoAsync(`${LIBRARY_DIR}${file}`);
      if (fileInfo.exists) {
        total += fileInfo.size ?? 0;
      }
    }
    return total;
  } catch {
    return 0;
  }
}

/** Format bytes as human-readable string (KB / MB). */
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
