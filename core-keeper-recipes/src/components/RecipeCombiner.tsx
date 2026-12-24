import { Flame, RotateCcw, Sparkles, ShieldAlert, Heart, X, CookingPot } from 'lucide-react';
import type { Ingredient, Rarity } from '../types/cooking';
import {
  combineIngredients,
  formatDurationTh,
  RARITY_MULTIPLIERS,
} from '../utils/recipeCalc';

interface RecipeCombinerProps {
  slotA: Ingredient | null;
  slotB: Ingredient | null;
  rarity: Rarity;
  activeSlot: 'A' | 'B';
  onSelectActiveSlot: (slot: 'A' | 'B') => void;
  onClearSlot: (slot: 'A' | 'B') => void;
  onClearAll: () => void;
  onChangeRarity: (rarity: Rarity) => void;
}

const RARITY_STYLES: Record<
  Rarity,
  { active: string; badge: string; label: string; mult: string }
> = {
  Regular: {
    active: 'border-stone-400 bg-stone-800 text-stone-100 shadow-inner',
    badge: 'border-stone-600 bg-stone-800/80 text-stone-300',
    label: 'Regular',
    mult: 'x1',
  },
  Rare: {
    active: 'border-sky-400 bg-sky-950/70 text-sky-200 shadow-[0_0_15px_rgba(56,189,248,0.2)]',
    badge: 'border-sky-500/50 bg-sky-950/60 text-sky-300',
    label: 'Rare',
    mult: 'x1.25',
  },
  Epic: {
    active:
      'border-purple-400 bg-purple-950/70 text-purple-200 shadow-[0_0_18px_rgba(192,132,252,0.25)]',
    badge: 'border-purple-500/50 bg-purple-950/60 text-purple-300',
    label: 'Epic',
    mult: 'x1.5',
  },
};

export function RecipeCombiner({
  slotA,
  slotB,
  rarity,
  activeSlot,
  onSelectActiveSlot,
  onClearSlot,
  onClearAll,
  onChangeRarity,
}: RecipeCombinerProps) {
  const result = slotA && slotB ? combineIngredients(slotA, slotB, rarity) : null;

  const renderSlot = (slot: 'A' | 'B', item: Ingredient | null) => {
    const isActive = activeSlot === slot;
    return (
      <div
        onClick={() => onSelectActiveSlot(slot)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') onSelectActiveSlot(slot);
        }}
        className={`relative flex min-h-[104px] cursor-pointer flex-col justify-between rounded-xl border p-3.5 transition-all ${
          isActive
            ? 'border-amber-500/80 bg-amber-950/20 shadow-[0_0_20px_rgba(245,158,11,0.12)]'
            : 'border-stone-700/80 bg-stone-900/70 hover:border-stone-600'
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <span
            className={`text-xs font-semibold uppercase tracking-wider ${
              isActive ? 'text-amber-400' : 'text-stone-400'
            }`}
          >
            ช่องวัตถุดิบที่ {slot === 'A' ? '1' : '2'} {isActive ? '• กำลังเลือก' : ''}
          </span>
          {item && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onClearSlot(slot);
              }}
              className="rounded-md p-1 text-stone-400 transition hover:bg-stone-800 hover:text-rose-400"
              title="นำวัตถุดิบออก"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {item ? (
          <div className="mt-2 flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-stone-700 bg-stone-950 text-xl">
              {item.icon}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <p className="truncate font-semibold text-stone-100">{item.nameTh}</p>
                {item.isGoldenOrLegendary && (
                  <span className="shrink-0 rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-bold text-amber-300 border border-amber-500/40">
                    GOLD
                  </span>
                )}
              </div>
              <p className="truncate text-xs text-stone-400">{item.name}</p>
            </div>
          </div>
        ) : (
          <div className="mt-2 flex flex-1 items-center justify-center rounded-lg border border-dashed border-stone-700/80 py-3 text-center text-xs text-stone-500">
            คลิกวัตถุดิบด้านล่างเพื่อใส่ช่องที่ {slot === 'A' ? '1' : '2'}
          </div>
        )}
      </div>
    );
  };

  return (
    <section className="rounded-2xl border border-amber-900/40 bg-[#13151d]/95 p-4 shadow-2xl backdrop-blur-md sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-500/40 bg-amber-500/15 text-amber-400">
            <CookingPot className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-stone-100 sm:text-xl">
              ตัวคำนวณสูตรอาหาร (Recipe Combiner)
            </h2>
            <p className="text-xs text-stone-400">
              เลือกวัตถุดิบ 2 ชิ้น (ไม่สนลำดับ • บัฟชนิดเดียวกันเลือกค่าสูงสุด ยกเว้นเลือดถาวร)
            </p>
          </div>
        </div>

        {(slotA || slotB) && (
          <button
            type="button"
            onClick={onClearAll}
            className="inline-flex items-center gap-1.5 rounded-lg border border-stone-700 bg-stone-800/80 px-3 py-1.5 text-xs font-medium text-stone-300 transition hover:border-rose-500/50 hover:text-rose-300"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            ล้างหม้อ
          </button>
        )}
      </div>

      {/* Slots + Rarity Controls */}
      <div className="mt-4 grid gap-4 lg:grid-cols-12">
        <div className="grid gap-3 sm:grid-cols-2 lg:col-span-7">
          {renderSlot('A', slotA)}
          {renderSlot('B', slotB)}
        </div>

        {/* Rarity Selector */}
        <div className="flex flex-col justify-between rounded-xl border border-stone-800 bg-stone-900/50 p-3.5 lg:col-span-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-stone-400">
              ระดับความหายากของอาหาร (Rarity)
            </span>
            <span className="text-xs text-stone-500">
              ตัวคูณฐาน: x{RARITY_MULTIPLIERS[rarity]}
            </span>
          </div>

          <div className="mt-2.5 grid grid-cols-3 gap-2">
            {(['Regular', 'Rare', 'Epic'] as Rarity[]).map((r) => {
              const style = RARITY_STYLES[r];
              const isSelected = rarity === r;
              return (
                <button
                  key={r}
                  type="button"
                  onClick={() => onChangeRarity(r)}
                  className={`flex flex-col items-center rounded-lg border px-2 py-2 text-center transition ${
                    isSelected
                      ? style.active
                      : 'border-stone-800 bg-stone-950/60 text-stone-400 hover:border-stone-700 hover:text-stone-200'
                  }`}
                >
                  <span className="text-xs font-bold">{style.label}</span>
                  <span className="mt-0.5 text-[11px] opacity-80">{style.mult}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-2.5 flex items-center justify-between text-xs">
            <span className="text-stone-400">โบนัส Golden/Legendary คู่:</span>
            {slotA?.isGoldenOrLegendary && slotB?.isGoldenOrLegendary ? (
              <span className="inline-flex items-center gap-1 font-semibold text-amber-300">
                <Sparkles className="h-3.5 w-3.5" />
                ทำงาน! (x1.15)
              </span>
            ) : (
              <span className="text-stone-500">ยังไม่ครบคู่ (x1)</span>
            )}
          </div>
        </div>
      </div>

      {/* Output Result */}
      <div className="mt-4">
        {result ? (
          <div className="rounded-xl border border-amber-500/30 bg-gradient-to-br from-stone-900/95 via-[#171923] to-amber-950/20 p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-md border px-2 py-0.5 text-xs font-bold ${RARITY_STYLES[result.rarity].badge}`}
                  >
                    {result.rarity} (x{result.rarityMultiplier})
                  </span>
                  {result.isDoubleGolden && (
                    <span className="inline-flex items-center gap-1 rounded-md border border-amber-400/50 bg-amber-500/20 px-2 py-0.5 text-xs font-bold text-amber-300">
                      <Sparkles className="h-3 w-3" />
                      Golden Pair x1.15
                    </span>
                  )}
                  <span className="rounded-md border border-stone-700 bg-stone-800/80 px-2 py-0.5 text-xs text-stone-300">
                    ตัวคูณรวม: x{result.totalMultiplier}
                  </span>
                </div>
                <h3 className="mt-2 text-xl font-bold text-amber-200">{result.foodNameTh}</h3>
                <p className="text-xs text-stone-400">{result.foodNameEn}</p>
              </div>

              <div className="flex items-center gap-1.5 rounded-lg border border-stone-800 bg-stone-950/70 px-3 py-1.5 text-xs text-stone-400">
                <Flame className="h-4 w-4 text-orange-400" />
                <span>ปรุงสำเร็จพร้อมเสิร์ฟ</span>
              </div>
            </div>

            <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {result.buffs.map((buff, idx) => {
                const isPerm = Boolean(buff.isPermanent) || buff.type === 'perm_max_health';
                const isImmune = buff.type.startsWith('immune_');
                return (
                  <div
                    key={`${buff.type}-${buff.fromIngredientId}-${idx}`}
                    className={`flex items-center justify-between rounded-lg border p-3 ${
                      isPerm
                        ? 'border-rose-500/40 bg-rose-950/20'
                        : 'border-stone-800 bg-stone-950/70'
                    }`}
                  >
                    <div className="min-w-0 pr-2">
                      <div className="flex items-center gap-1.5">
                        {isPerm && <Heart className="h-3.5 w-3.5 shrink-0 text-rose-400" />}
                        {isImmune && (
                          <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                        )}
                        <p className="truncate text-sm font-semibold text-stone-100">
                          {buff.labelTh}
                        </p>
                      </div>
                      <p className="truncate text-[11px] text-stone-400">
                        {buff.label} • {formatDurationTh(buff.durationSec, buff.isPermanent)}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <span
                        className={`text-base font-bold ${
                          isPerm ? 'text-rose-300' : 'text-amber-300'
                        }`}
                      >
                        +{buff.scaledValue}
                        {buff.unit}
                      </span>
                      {result.totalMultiplier > 1 && !isImmune && (
                        <p className="text-[10px] text-stone-500">
                          พื้นฐาน +{buff.value}
                          {buff.unit}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-stone-800 bg-stone-950/40 py-6 text-center">
            <p className="text-sm font-medium text-stone-400">
              เลือกวัตถุดิบให้ครบ 2 ชิ้นเพื่อดูผลลัพธ์ค่าสถานะของอาหาร
            </p>
            <p className="mt-1 text-xs text-stone-500">
              สามารถเลือกจากรายการด้านล่าง หรือกดใช้สูตรแนะนำตามสายได้ทันที
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
