import { BRAND_IMAGES, FARMER_STORIES } from '../data/menu';

export function FarmerStory() {
  return (
    <section id="kisah-petani" className="no-print bg-[#F4F2EC] text-[#1E1915] py-16 lg:py-20 min-h-[calc(100svh-4rem)]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Left: Roaster drum authentic photography from PDF */}
          <div className="lg:col-span-5 relative overflow-hidden min-h-[280px] bg-[#002312]">
            <img
              src={BRAND_IMAGES.roasterDrum}
              alt="Mesin sangrai kopi segar batch kecil NGOPIIN ajaa"
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#002312]/90 via-[#002312]/55 to-transparent p-6 text-white">
              <p className="font-display font-bold text-2xl leading-tight">
                Kopi segar itu hak kamu, bukan keberuntungan.
              </p>
              <p className="text-xs text-white/80 mt-1">
                Pangalengan · Garut · Ciwidey
              </p>
            </div>
          </div>

          {/* Right: Alternating clean white & dark green blocks mirroring PDF Slide 7 & 9 */}
          <div className="lg:col-span-7 flex flex-col justify-between gap-5">
            <div className="bg-[#013B20] text-white px-6 py-5">
              <p className="text-xs font-medium text-[#C28E4F]">Asal-Usul Kopi Kami</p>
              <h2 className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight leading-none mt-1">
                Ngopiin Aja, Kenal Petaninya
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 flex-1">
              {FARMER_STORIES.map((story, index) => {
                const dark = index === 1;
                return (
                  <article
                    key={story.id}
                    className={`p-5 flex flex-col justify-between border ${
                      dark
                        ? 'bg-[#013B20] text-white border-[#013B20]'
                        : 'bg-white text-[#1E1915] border-[#E2DBD0]'
                    }`}
                  >
                    <div>
                      <p
                        className={`text-xs font-medium ${
                          dark ? 'text-[#C28E4F]' : 'text-[#7D5324]'
                        }`}
                      >
                        {story.region}
                      </p>
                      <h3
                        className={`font-display font-bold text-xl leading-tight mt-2 ${
                          dark ? 'text-white' : 'text-[#013B20]'
                        }`}
                      >
                        {story.title}
                      </h3>
                      <p
                        className={`text-sm mt-2 leading-relaxed ${
                          dark ? 'text-white/80' : 'text-[#4D4339]'
                        }`}
                      >
                        {story.summary}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
