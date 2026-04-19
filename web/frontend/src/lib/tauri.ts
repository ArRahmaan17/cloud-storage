/**
 * Platform detection & native Tauri integration utilities.
 *
 * When running inside a Tauri shell the `window.__TAURI_INTERNALS__` global
 * is present.  We gate every Tauri import behind that check so the same
 * Svelte code can run both in the browser (web deploy) and in the desktop
 * client without any build-time flags.
 */

/** True when the page is hosted inside the Tauri webview. */
export const isTauri: boolean =
  typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;

/**
 * Save bytes directly to the user's Downloads folder via a Rust command.
 * Falls back to the normal browser blob-download when not in Tauri.
 */
export async function nativeSaveFile(
  filename: string,
  data: Uint8Array
): Promise<{ success: boolean; path: string; error?: string }> {
  if (!isTauri) {
    // browser fallback – identical to the existing downloadFile logic
    const blob = new Blob([data]);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    return { success: true, path: '' };
  }

  const { invoke } = await import('@tauri-apps/api/core');
  return invoke<{ success: boolean; path: string; error?: string }>(
    'save_file_to_disk',
    { filename, data: Array.from(data) }
  );
}

/**
 * Open a native "Save As" dialog to let the user choose where to save a file.
 * Falls back to nativeSaveFile (Downloads dir) when the user cancels or
 * when not running inside Tauri.
 */
export async function nativeSaveAs(
  filename: string,
  data: Uint8Array
): Promise<{ success: boolean; path: string }> {
  if (!isTauri) {
    return nativeSaveFile(filename, data);
  }

  const { save } = await import('@tauri-apps/plugin-dialog');
  const { writeFile } = await import('@tauri-apps/plugin-fs');

  const selected = await save({
    defaultPath: filename,
    filters: [{ name: 'All Files', extensions: ['*'] }],
  });

  if (!selected) {
    // user cancelled
    return { success: false, path: '' };
  }

  await writeFile(selected, data);
  return { success: true, path: selected };
}

/**
 * Get the default downloads directory from the Rust backend.
 */
export async function getDownloadDir(): Promise<string | null> {
  if (!isTauri) return null;
  const { invoke } = await import('@tauri-apps/api/core');
  return invoke<string>('get_download_dir');
}
