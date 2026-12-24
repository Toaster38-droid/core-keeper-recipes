import { MapPin, Plus, Sparkles } from 'lucide-react';
import type { Ingredient } from '../types/cooking';
import { formatDurationTh } from '../utils/recipeCalc';

interface IngredientCardProps {
  ingredient: Ingredient;
  inSlotA: boolean;
  inSlotB: boolean;
  onAddToActiveSlot: (ingredient: Ingredient) => void;
}

const CATEGORY_BADGE: Record<Ingredient['category'], { label: string; style: string }> = {
  ATK: {
    label: 'ATK',
    style: 'border-rose-500/40 bg-rose-500/15 text-rose-300',
  },
  MAG: {
    label: 'MAG',
    style: 'border-violet-500/40 bg-violet-500/15 text-violet-300',
  },
  OTHER: {
    label: 'อื่นๆ',
    style: 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300',
  },
};

export function IngredientCard({
  ingredient,
  inSlotA,
  inSlotB,
  onAddToActiveSlot,
}: IngredientCardProps) {
  const cat = CATEGORY_BADGE[ingredient.category];

  return (
    <div
      className={`group flex flex-col justify-between rounded-2xl border p-4 transition-all ${
        ingredient.isGoldenOrLegendary
          ? 'border-amber-500/40 bg-gradient-to-b from-amber-950/20 to-[#14161f] hover:border-amber-400/70'
          : 'border-stone-800 bg-[#14161f]/90 hover:border-stone-600'
      }`}
    >
      <div>
        {/* Header */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border text-xl ${
                ingredient.isGoldenOrLegendary
                  ? 'border-amber-500/40 bg-amber-950/40'
                  : 'border-stone-700/80 bg-stone-950'
              }`}
            >
              {ingredient.icon}
            </div>
            <div className="min-w-0">
              <h3 className="truncate font-bold text-stone-100">{ingredient.nameTh}</h3>
              <p className="truncate text-xs text-stone-400">{ingredient.name}</p>
            </div>
          </div>

          <div className="flex shrink-0 flex-col items-end gap-1">
            <span className={`rounded-md border px-2 py-0.5 text-[10px] font-bold ${cat.style}`}>
              {cat.label}
            </span>
            {ingredient.isGoldenOrLegendary && (
              <span className="inline-flex items-center gap-0.5 rounded-md border border-amber-400/40 bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-bold text-amber-300">
                <Sparkles className="h-2.5 w-2.5" />
                ทองคำ/ตำนาน
              </span>
            )}
          </div>
        </div>

        {/* Source */}
        <div className="mt-3 flex items-start gap-1.5 text-xs text-stone-400">
          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-stone-500" />
          <span>{ingredient.source}</span>
        </div>

        {/* Buffs */}
        <div className="mt-3 space-y-1.5">
          {ingredient.buffs.map((buff, idx) => (
            <div
              key={`${buff.type}-${idx}`}
              className="flex items-center justify-between rounded-lg border border-stone-800/80 bg-stone-950/60 px-2.5 py-1.5 text-xs"
            >
              <div className="min-w-0 pr-2">
                <span className="font-medium text-stone-200">{buff.labelTh}</span>
                <span className="ml-1.5 text-[10px] text-stone-500">
                  ({formatDurationTh(buff.durationSec, buff.isPermanent)})
                </span>
              </div>
              <span className="shrink-0 font-bold text-amber-300">
                +{buff.value}
                {buff.unit}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Footer action */}
      <div className="mt-4 flex items-center justify-between gap-2 pt-1">
        <div className="flex gap-1">
          {inSlotA && (
            <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-bold text-amber-300">
              ช่อง 1
            </span>
          )}
          {inSlotB && (
            <span className="rounded bg-sky-500/20 px-1.5 py-0.5 text-[10px] font-bold text-sky-300">
              ช่อง 2
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => onAddToActiveSlot(ingredient)}
          className="ml-auto inline-flex items-center gap-1.5 rounded-xl border border-stone-700 bg-stone-800/90 px-3 py-1.5 text-xs font-semibold text-stone-200 transition hover:border-amber-500/60 hover:bg-amber-500/20 hover:text-amber-200"
        >
          <Plus className="h-3.5 w-3.5" />
          ใส่หม้อปรุง
        </button>
      </div>
    </div>
  );
}
