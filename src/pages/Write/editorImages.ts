import { toast } from '@/components/ui';
import { imageFileToDataUrl } from '@/lib';
import type { Editor } from '@tiptap/react';

/** Inserts an image by URL, the path that needs no upload backend. */
export function insertImageByUrl(editor: Editor): void {
  const url = window.prompt('Image URL');
  if (!url || !/^https?:\/\//i.test(url)) return;
  // The URL's last segment is a poor description but better than none: without an alt
  // attribute a screen reader may announce the whole URL instead.
  const alt = url.split(/[?#]/)[0].split('/').pop()?.replace(/\.[^.]+$/, '') ?? '';
  editor.chain().focus().setImage({ src: url, alt }).run();
}

/** Crops and compresses the chosen file, then inserts it. */
export async function insertImageFromFile(editor: Editor, file: File): Promise<void> {
  const src = await imageFileToDataUrl(file);
  editor.chain().focus().setImage({ src, alt: file.name.replace(/\.[^.]+$/, '') }).run();
}

/** Reports why a file was refused instead of dropping the upload silently. */
export function reportUpload(
  insert: (editor: Editor, file: File) => Promise<void>,
  editor: Editor,
  file: File,
): void {
  insert(editor, file).catch((error: unknown) => {
    toast.error(error instanceof Error ? error.message : 'That image could not be added.');
  });
}
