import Image from "next/image";
import type { SpaceDetailDto } from "@aurora/types";

interface SpaceGalleryProps {
  space: SpaceDetailDto;
}

export function SpaceGallery({ space }: SpaceGalleryProps) {
  const sortedImages = [...space.images].sort(
    (a, b) => a.sortOrder - b.sortOrder,
  );
  const secondImage = sortedImages[1]?.url ?? space.primaryImage;
  const thirdImage = sortedImages[2]?.url ?? space.primaryImage;

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
      <div className="md:col-span-7 h-64 md:h-90 rounded-lg border border-(--border-subtle) overflow-hidden bg-(--bg-subtle) relative">
        <Image
          src={space.primaryImage}
          alt={space.name}
          fill
          sizes="(max-width: 768px) 100vw, 60vw"
          className="object-cover"
        />
      </div>
      <div className="md:col-span-5 flex flex-col gap-4">
        <div className="h-44 md:h-43 rounded-lg border border-(--border-subtle) overflow-hidden bg-(--bg-subtle) relative">
          <Image
            src={secondImage}
            alt={`${space.name} sudut 2`}
            fill
            sizes="(max-width: 768px) 100vw, 40vw"
            className="object-cover"
          />
        </div>
        <div className="h-44 md:h-43 rounded-lg border border-(--border-subtle) overflow-hidden bg-(--bg-subtle) relative">
          <Image
            src={thirdImage}
            alt={`${space.name} sudut 3`}
            fill
            sizes="(max-width: 768px) 100vw, 40vw"
            className="object-cover"
          />
        </div>
      </div>
    </div>
  );
}
