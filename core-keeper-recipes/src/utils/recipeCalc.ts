import type { Buff, CombinedFoodResult, Ingredient, Rarity } from '../types/cooking';

export const RARITY_MULTIPLIERS: Record<Rarity, number> = {
  Regular: 1,
  Rare: 1.25,
  Epic: 1.5,
};

export const GOLDEN_PAIR_MULTIPLIER = 1.15;

export const RARITY_LABELS_TH: Record<Rarity, string> = {
  Regular: 'ธรรมดา (Regular)',
  Rare: 'หายาก (Rare)',
  Epic: 'มหากาพย์ (Epic)',
};

function isPermanentHealthBuff(buff: Buff): boolean {
  return Boolean(buff.isPermanent) || buff.type === 'perm_max_health';
}

function isImmuneBuff(buff: Buff): boolean {
  return buff.type.startsWith('immune_');
}

function roundBuffValue(value: number, unit: string): number {
  if (unit === '/s') {
    return Math.round(value * 10) / 10;
  }
  return Math.round(value * 10) / 10;
}

/**
 * Generate a thematic RPG dish name from two ingredients regardless of order.
 */
function buildDishNames(
  ingA: Ingredient,
  ingB: Ingredient,
  rarity: Rarity,
  isDoubleGolden: boolean
): { foodNameTh: string; foodNameEn: string } {
  // Sort by id so order never changes the dish name
  const [first, second] = [ingA, ingB].sort((a, b) => a.id.localeCompare(b.id));

  const rarityPrefixTh: Record<Rarity, string> = {
    Regular: '',
    Rare: 'ชั้นดี ',
    Epic: 'ระดับตำนาน ',
  };

  const prefixEn: Record<Rarity, string> = {
    Regular: '',
    Rare: 'Rare ',
    Epic: 'Epic ',
  };

  if (first.id === second.id) {
    const goldenTagTh = isDoubleGolden ? 'ทองคำคู่ ' : '';
    const goldenTagEn = isDoubleGolden ? 'Golden ' : '';
    return {
      foodNameTh: `สตูว์${first.nameTh}${goldenTagTh}${rarityPrefixTh[rarity]}`.trim(),
      foodNameEn: `${prefixEn[rarity]}${goldenTagEn}${first.name} Medley`.trim(),
    };
  }

  const goldenTagTh = isDoubleGolden ? ' (สูตรทองคำคู่)' : '';
  return {
    foodNameTh: `${first.nameTh}ผัด${second.nameTh}${rarityPrefixTh[rarity] ? ` ${rarityPrefixTh[rarity].trim()}` : ''}${goldenTagTh}`,
    foodNameEn: `${prefixEn[rarity]}${first.name} & ${second.name} Platter`,
  };
}

/**
 * Combine two ingredients according to Core Keeper cooking rules:
 * 1. Order-independent (A + B === B + A).
 * 2. Same buff type keeps only the higher value, EXCEPT permanent max health which is always kept.
 * 3. Applies rarity multiplier (1x / 1.25x / 1.5x) and x1.15 bonus if both ingredients are Golden/Legendary.
 */
export function combineIngredients(
  ingA: Ingredient,
  ingB: Ingredient,
  rarity: Rarity
): CombinedFoodResult {
  const isDoubleGolden = ingA.isGoldenOrLegendary && ingB.isGoldenOrLegendary;
  const rarityMultiplier = RARITY_MULTIPLIERS[rarity];
  const goldenMultiplier = isDoubleGolden ? GOLDEN_PAIR_MULTIPLIER : 1;
  const totalMultiplier = Math.round(rarityMultiplier * goldenMultiplier * 10000) / 10000;

  const permanentBuffs: Array<Buff & { fromIngredientId: string }> = [];
  const bestByType = new Map<string, Buff & { fromIngredientId: string }>();

  // Deterministic order for tie-breaking when values are equal
  const orderedInputs = [ingA, ingB].sort((a, b) => a.id.localeCompare(b.id));

  for (const ing of orderedInputs) {
    for (const buff of ing.buffs) {
      if (isPermanentHealthBuff(buff)) {
        permanentBuffs.push({ ...buff, fromIngredientId: ing.id });
        continue;
      }

      const existing = bestByType.get(buff.type);
      if (!existing || buff.value > existing.value) {
        bestByType.set(buff.type, { ...buff, fromIngredientId: ing.id });
      }
    }
  }

  const mergedRawBuffs = [...permanentBuffs, ...Array.from(bestByType.values())];

  const finalBuffs = mergedRawBuffs.map((buff) => {
    const scaledValue = isImmuneBuff(buff)
      ? 100
      : roundBuffValue(buff.value * totalMultiplier, buff.unit);

    return {
      ...buff,
      scaledValue,
    };
  });

  const { foodNameTh, foodNameEn } = buildDishNames(ingA, ingB, rarity, isDoubleGolden);

  return {
    ingredients: [ingA, ingB],
    foodNameTh,
    foodNameEn,
    rarity,
    isDoubleGolden,
    rarityMultiplier,
    goldenMultiplier,
    totalMultiplier,
    buffs: finalBuffs,
  };
}

/**
 * Format duration in seconds into a readable Thai string (e.g., "5 นาที" or "60 วินาที").
 */
export function formatDurationTh(durationSec?: number, isPermanent?: boolean): string {
  if (isPermanent) return 'ถาวร (Permanent)';
  if (!durationSec) return 'ถาวร';
  if (durationSec >= 60 && durationSec % 60 === 0) {
    return `${durationSec / 60} นาที`;
  }
  return `${durationSec} วินาที`;
}
