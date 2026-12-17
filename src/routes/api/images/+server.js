import { readdir } from 'fs/promises';
import path from 'path';

export async function GET({ url }) {
  const baseDirectory = path.resolve('assets/images');
  const dirParam = url.searchParams.get('dir') || '';

  const imagesDir = path.resolve(dirParam);

  if (!imagesDir.startsWith(baseDirectory)) {
    return new Response(
      JSON.stringify({ error: 'Access to this directory is restricted' }),
      {
        status: 403,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }

  try {
    const files = await readdir(imagesDir);

    const images = files.filter((file) =>
      ['.jpg', '.jpeg', '.png', '.svg'].some((ext) => file.endsWith(ext))
    );

    return new Response(JSON.stringify(images), {
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error reading image directory:', error);
    return new Response(JSON.stringify({ error: 'Failed to read directory' }), {
      status: 500,
    });
  }
}
