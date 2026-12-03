/* The homepage's sample media (public/media, built by scripts/build-media.py): look up a slot's files
   with their sizes, from the manifest the build writes. */
import manifest from '../../public/media/media-manifest.json';

export interface MediaFile {
  slot: string;
  file: string;
  type: 'video' | 'photo' | 'poster' | 'thumbnail';
  width: number;
  height: number;
}

const files = manifest as MediaFile[];

/** The n-th video of a slot (1-based), with its WebM, MP4 and poster. */
export function video(slot: string, n?: number) {
  const name = n ? `${slot}-${n}` : slot;
  const pick = (suffix: string) => {
    const f = files.find((x) => x.file === `/media/${slot}/${name}${suffix}`);
    if (!f) throw new Error(`media: no ${name}${suffix} in the manifest`);
    return f;
  };
  return { webm: pick('.webm').file, mp4: pick('.mp4').file, poster: pick('-poster.webp') };
}

/** The n-th photo of a slot (1-based): the half-size thumbnail, which is ample for these small frames. */
export function photo(slot: string, n?: number) {
  const name = n ? `${slot}-${n}` : slot;
  const f = files.find((x) => x.file === `/media/${slot}/${name}-thumb.webp`);
  if (!f) throw new Error(`media: no ${name}-thumb.webp in the manifest`);
  return f;
}
