import Image from "next/image";

const POSTERS = [
  { id: "693134", path: "/6o5cJjA4srfvU52UKWaqPUuPPgl.jpg", title: "Dune: Part Two" },
  { id: "666277", path: "/z34UKyOAONFN54O340rL1dQRHKa.jpg", title: "Past Lives" },
  { id: "120467", path: "/1wk0vpNCX5T40KsGQKjfoDAhmJw.jpg", title: "The Grand Budapest Hotel" },
  { id: "48311", path: "/sCyTgUNzvAfMFPvPFNFVwnMO0Hm.jpg", title: "Parasite" },
  { id: "545611", path: "/vbR5YirdyIQyLzWHALmdDAJshWC.jpg", title: "Everything Everywhere All at Once" },
  { id: "313369", path: "/2aBAqu6f0fBpr47gDI6Fje56sCn.jpg", title: "La La Land" },
];

const IMAGE_BASE = "https://image.tmdb.org/t/p/w342";

export function PosterCollage() {
  return (
    <div
      aria-hidden
      className="pointer-events-none relative mx-auto grid w-full max-w-lg grid-cols-2 gap-3 sm:gap-4"
    >
      {[0, 1].map((column) => (
        <div
          key={column}
          className={`flex flex-col gap-3 sm:gap-4 ${
            column === 1 ? "mt-10" : ""
          }`}
        >
          {POSTERS.filter((_, index) => index % 2 === column).map((poster, index) => (
            <div
              key={poster.id}
              className="poster-frame relative w-full"
              style={{
                transform: `rotate(${(column === 0 ? -1 : 1) * (0.6 + index * 0.4)}deg)`,
              }}
            >
              <Image
                src={`${IMAGE_BASE}${poster.path}`}
                alt=""
                fill
                sizes="(max-width: 1024px) 40vw, 240px"
                priority={column === 0 && index === 0}
                className="object-cover"
              />
            </div>
          ))}
        </div>
      ))}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-canvas via-transparent to-canvas/40" />
    </div>
  );
}
