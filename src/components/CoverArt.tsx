import { useState } from 'react';
import { Disc3 } from 'lucide-react';

interface CoverArtProps {
  src?: string;
  alt: string;
  accentTint?: string;
  sizeClass?: string;
  roundedClass?: string;
  iconSize?: number;
}

export function CoverArt({
  src,
  alt,
  accentTint = '#3B5B78',
  sizeClass = 'w-11 h-11',
  roundedClass = 'rounded-md',
  iconSize = 20,
}: CoverArtProps) {
  const [failed, setFailed] = useState(false);
  const showImage = Boolean(src) && !failed;

  return (
    <div
      className={`relative overflow-hidden shrink-0 select-none bg-[#E6E6E6] dark:bg-[#323232] border border-black/8 dark:border-white/8 ${sizeClass} ${roundedClass}`}
      style={
        !showImage
          ? {
              background: `linear-gradient(135deg, ${accentTint}, #1F2937)`,
            }
          : undefined
      }
    >
      {showImage ? (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover scale-[1.06] block"
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center text-white/85">
          <Disc3 size={iconSize} strokeWidth={1.75} aria-hidden="true" />
        </div>
      )}
    </div>
  );
}
