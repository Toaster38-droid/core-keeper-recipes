import { Sparkles, Play } from 'lucide-react';
import type { Ingredient, PresetBuild, Rarity } from '../types/cooking';
import { combineIngredients } from '../utils/recipeCalc';

interface PresetBuildsProps {
  presets: PresetBuild[];
  ingredientsById: Record<string, Ingredient>;
  onApplyPreset: (ingA: Ingredient, ingB: Ingredient, rarity: Rarity) => void;
}

const ACCENT_MAP: Record<string, string> = {
  amber: 'border-amber-500/35 hover:border-amber-400/70',
  orange: 'border-orange-500/35 hover:border-orange-400/70',
  violet: 'border-violet-500/35 hover:border-violet-400/70',
  emerald: 'border-emerald-500/35 hover:border-emerald-400/70',
  cyan: 'border-cyan-500/35 hover:border-cyan-400/70',
  rose: 'border-rose-500/35 hover:border-rose-400/70',
};

const TAG_MAP: Record<string, string> = {
  amber: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  orange: 'bg-orange-500/15 text-orange-300 border-orange-500/30',
  violet: 'bg-violet-500/15 text-violet-300 border-violet-500/30',
  emerald: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  cyan: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
  rose: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
};

export function PresetBuilds({
  presets,
  ingredientsById,
  onApplyPreset,
}: PresetBuildsProps) {
  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-stone-100 sm:text-xl">
            รายการสูตรแนะนำตามสาย (Preset Builds)
          </h2>
          <p className="text-xs text-stone-400">
            คลิก &quot;ทดลองใส่หม้อ&quot; เพื่อจำลองสูตรลงในตัวคำนวณด้านบนทันที
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {presets.map((preset) => {
          const ingA = ingredientsById[preset.ingredientIds[0]];
          const ingB = ingredientsById[preset.ingredientIds[1]];
          if (!ingA || !ingB) return null;

          const preview = combineIngredients(ingA, ingB, preset.recommendedRarity);

          return (
            <div
              key={preset.id}
              className={`flex flex-col justify-between rounded-2xl border bg-[#14161f]/90 p-4 transition-all ${
                ACCENT_MAP[preset.accentColor] ?? 'border-stone-700'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`rounded-md border px-2 py-0.5 text-[11px] font-bold ${
                      TAG_MAP[preset.accentColor] ?? 'bg-stone-800 text-stone-300'
                    }`}
                  >
                    {preset.roleTag}
                  </span>
                  <span className="text-[11px] font-medium text-stone-400">
                    แนะนำ: {preset.recommendedRarity}
                    {preview.isDoubleGolden && ' • ทองคำคู่ x1.15'}
                  </span>
                </div>

                <h3 className="mt-2.5 text-base font-bold text-stone-100">{preset.titleTh}</h3>
                <p className="mt-1 text-xs leading-relaxed text-stone-400">
                  {preset.descriptionTh}
                </p>

                {/* Ingredients Pair */}
                <div className="mt-3 flex items-center gap-2 rounded-xl border border-stone-800/90 bg-stone-950/60 p-2.5 text-xs">
                  <div className="flex min-w-0 flex-1 items-center gap-1.5">
                    <span className="text-base">{ingA.icon}</span>
                    <span className="truncate font-medium text-stone-200">{ingA.nameTh}</span>
                  </div>
                  <span className="font-bold text-amber-500">+</span>
                  <div className="flex min-w-0 flex-1 items-center gap-1.5">
                    <span className="text-base">{ingB.icon}</span>
                    <span className="truncate font-medium text-stone-200">{ingB.nameTh}</span>
                  </div>
                </div>

                {/* Resulting Buffs Preview */}
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {preview.buffs.map((buff, idx) => (
                    <span
                      key={`${buff.type}-${idx}`}
                      className="inline-flex items-center gap-1 rounded-md border border-stone-800 bg-stone-900/90 px-2 py-1 text-[11px] text-stone-300"
                    >
                      <span className="text-stone-400">{buff.labelTh}</span>
                      <span className="font-bold text-amber-300">
                        +{buff.scaledValue}
                        {buff.unit}
                      </span>
                    </span>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => onApplyPreset(ingA, ingB, preset.recommendedRarity)}
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/15 px-3 py-2 text-xs font-bold text-amber-300 transition hover:bg-amber-500/25 hover:text-amber-200"
              >
                {preview.isDoubleGolden ? (
                  <Sparkles className="h-3.5 w-3.5" />
                ) : (
                  <Play className="h-3.5 w-3.5" />
                )}
                ทดลองใส่หม้อ
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
