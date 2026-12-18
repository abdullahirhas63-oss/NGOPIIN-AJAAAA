import { Flame } from 'lucide-react';
import { BRAND_IMAGES, COFFEE_LEVELS } from '../data/menu';
import { formatRupiah } from '../utils/orderMath';

export function LevelGuide() {
  return (
    <section
      id="panduan-level"
      className="no-print relative bg-[#013B20] text-white py-16 lg:py-20 overflow-hidden min-h-[calc(100svh-4rem)]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-16"
        style={{ backgroundImage: `url(${BRAND_IMAGES.beansFlying})` }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#013B20]/95 via-[#013B20]/90 to-[#002312]"
      />

      <div className="relative max-w-[1200px] mx-auto px-4 sm:px-6 space-y-8">
        {/* PDF-inspired dark banner header */}
        <div className="bg-[#002312] border border-white/10 px-6 py-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-[#C28E4F]">Panduan Racikan · Gaya Gacoan</p>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight leading-none mt-1">
              Skala Level Kepekatan &amp; Rempah Kopi
            </h2>
          </div>
          <p className="text-sm text-white/75 max-w-[38ch]">
            Dari Kalem Lv. 0 yang creamy hingga Begadang Lv. 8 dengan triple shot &amp; sentuhan
            jahe merah hangat.
          </p>
        </div>

        {/* Crisp white & alternating bar cards reminiscent of PDF Slide 17 */}
        <div className="bg-white text-[#1E1915] p-6 sm:p-8 shadow-xl">
          <div className="divide-y divide-[#E8E3D9]">
            {COFFEE_LEVELS.map((lvl, idx) => {
              const barWidthPercent = Math.round(((idx + 1) / COFFEE_LEVELS.length) * 100);
              return (
                <div
                  key={lvl.level}
                  className="py-4 first:pt-0 last:pb-0 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-6 items-center"
                >
                  <div className="md:col-span-3 flex items-center gap-3">
                    <span className="inline-flex items-center justify-center w-14 h-9 bg-[#013B20] text-white font-display font-bold text-lg tabular-nums shrink-0">
                      Lv. {lvl.level}
                    </span>
                    <div>
                      <p className="font-bold text-sm text-[#013B20] leading-tight">{lvl.label}</p>
                      <p className="text-xs text-[#6F6255]">{lvl.tagline}</p>
                    </div>
                  </div>

                  {/* Bronze bar inspired directly by PDF Slide 17 financial chart */}
                  <div className="md:col-span-3">
                    <div className="w-full h-3.5 bg-[#EFEAE1] overflow-hidden" aria-hidden="true">
                      <div
                        className="h-full bg-[#A87539]"
                        style={{ width: `${barWidthPercent}%` }}
                      />
                    </div>
                    <div className="mt-1 flex items-center gap-1 text-[11px] text-[#7D5324]">
                      <Flame className="w-3 h-3" aria-hidden="true" />
                      <span>Intensitas {lvl.strength}/5</span>
                    </div>
                  </div>

                  <p className="md:col-span-4 text-sm text-[#4D4339] leading-snug">
                    {lvl.detail}
                  </p>

                  <p className="md:col-span-2 md:text-right font-mono font-semibold text-sm tabular-nums text-[#013B20]">
                    {lvl.extraPrice === 0 ? 'Termasuk' : `+${formatRupiah(lvl.extraPrice)}`}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
