import Image from 'next/image';

type Photo = { name: string; portrait?: boolean; side?: 'left' | 'right' };

// Mostly landscape frames. The three portrait shots are cropped to the tile and
// anchored left, then right, then left, so they alternate sides as the strip slides.
const photos: Photo[] = [
  { name: 'factory_field' },
  { name: 'farmer_cane' },
  { name: 'farm_road', portrait: true, side: 'left' },
  { name: 'loading_cane' },
  { name: 'nzoia_gate' },
  { name: 'planting', portrait: true, side: 'right' },
  { name: 'cane_cutter1' },
  { name: 'truck_weighbridge' },
  { name: 'truck_mud', portrait: true, side: 'left' },
  { name: 'factory_cane' },
];

// Tiles widen on phones so a single photograph still reads at that size.
const TILE = 'w-[68vw] sm:w-[42vw] lg:w-[30vw]';

export default function PhotoCarousel() {
  // The strip is drawn twice so translating it by half its width loops seamlessly.
  const track = [...photos, ...photos];

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 select-none overflow-hidden"
    >
      <div className="flex h-full w-max animate-[marquee-scroll_120s_linear_infinite] motion-reduce:animate-none">
        {track.map((photo, index) => (
          <div key={`${photo.name}-${index}`} className={`relative h-full shrink-0 ${TILE}`}>
            <Image
              src={`/images/${photo.name}.avif`}
              alt=""
              fill
              sizes="(max-width: 640px) 68vw, (max-width: 1024px) 42vw, 30vw"
              className="animate-[photo-drift_20s_ease-in-out_infinite] object-cover motion-reduce:animate-none"
              style={{
                objectPosition:
                  photo.side === 'left' ? '18% 50%' : photo.side === 'right' ? '82% 50%' : '50% 50%',
                animationDelay: `${(index % photos.length) * -2.1}s`,
              }}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
