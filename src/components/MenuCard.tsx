import { useState } from 'react';
import { Coffee, Plus } from 'lucide-react';
import type { MenuItem } from '../types';
import { formatRupiah } from '../utils/orderMath';

interface MenuCardProps {
  item: MenuItem;
  onSelect: (item: MenuItem) => void;
}

export function MenuCard({ item, onSelect }: MenuCardProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const isForest = item.accentTone === 'forest';

  return (
    <article
      className={`group flex flex-col h-full transition-transform duration-200 hover:-translate-y-0.5 ${
        isForest
          ? 'bg-[#013B20] text-white border border-white/15'
          : 'bg-white text-[#1E1915] border border-[#E2DBD0]'
      }`}
    >
      {/* Visual Area — uniform 4:3 aspect ratio across grid */}
      <div
        className={`relative aspect-[4/3] overflow-hidden flex items-center justify-center ${
          isForest ? 'bg-[#002312]' : 'bg-[#F4F2EC]'
        }`}
      >
        {imgFailed ? (
          <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#013B20] to-[#3D2314] text-white/85 px-4 text-center">
            <Coffee className="w-8 h-8 text-[#C28E4F]" aria-hidden="true" />
            <span className="font-display text-lg font-bold">{item.name}</span>
          </div>
        ) : item.circularCrop ? (
          <div className="w-44 h-44 sm:w-48 sm:h-48 rounded-full overflow-hidden shadow-md bg-white border-2 border-white/80 transition-transform duration-300 group-hover:scale-105">
            <img
              src={item.image}
              alt={item.name}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover object-[42%_50%] scale-[1.22]"
            />
          </div>
        ) : (
          <img
            src={item.image}
            alt={item.name}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        )}
      </div>

      {/* Content Area — consistent field order & aligned price baseline */}
      <div className="flex flex-col flex-1 p-5">
        <div
          className={`flex items-center gap-2 text-xs mb-1.5 ${
            isForest ? 'text-[#E8D5B8]' : 'text-[#6A5A4A]'
          }`}
        >
          <span>{item.categoryLabel}</span>
          {item.highlightLabel && (
            <>
              <span aria-hidden="true">·</span>
              <span className={`font-semibold ${isForest ? 'text-[#C28E4F]' : 'text-[#8C5E2A]'}`}>
                {item.highlightLabel}
              </span>
            </>
          )}
        </div>

        <h3
          className={`font-display font-bold text-2xl leading-tight tracking-tight ${
            isForest ? 'text-white' : 'text-[#013B20]'
          }`}
        >
          {item.name}
        </h3>

        <p
          className={`mt-2 text-sm leading-relaxed line-clamp-2 ${
            isForest ? 'text-white/80' : 'text-[#4D4339]'
          }`}
        >
          {item.description}
        </p>

        {item.harvestRegion && (
          <p
            className={`mt-2 text-xs ${isForest ? 'text-white/60' : 'text-[#6F6255]'}`}
          >
            Asal: {item.harvestRegion}
          </p>
        )}

        <div className="mt-auto pt-5 flex items-center justify-between gap-3 border-t border-current/10">
          <div>
            <p
              className={`font-mono font-semibold text-lg tabular-nums leading-none ${
                isForest ? 'text-white' : 'text-[#013B20]'
              }`}
            >
              {formatRupiah(item.price)}
            </p>
            {item.mode === 'drink-level' && (
              <p className={`text-[11px] mt-1 ${isForest ? 'text-white/65' : 'text-[#6F6255]'}`}>
                Atur Level 0–8
              </p>
            )}
            {item.mode === 'beans-roast' && (
              <p className={`text-[11px] mt-1 ${isForest ? 'text-white/65' : 'text-[#6F6255]'}`}>
                Pilih sangrai &amp; giling
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() => onSelect(item)}
            aria-label={`Pilih ${item.name}`}
            className={`inline-flex items-center gap-1.5 text-sm font-semibold px-4 py-2.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isForest
                ? 'bg-[#A87539] hover:bg-[#C28E4F] text-white'
                : 'bg-[#013B20] hover:bg-[#054D2B] text-white'
            }`}
          >
            <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{item.mode === 'drink-level' ? 'Pilih Level' : 'Tambah'}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
