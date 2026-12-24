export type IngredientCategory = 'ATK' | 'MAG' | 'OTHER';

export type Rarity = 'Regular' | 'Rare' | 'Epic';

export interface Buff {
  /** Unique buff identifier used for deduplication and filtering */
  type: string;
  /** English buff name */
  label: string;
  /** Thai buff name */
  labelTh: string;
  /** Base numeric value (at Regular rarity, before multipliers) */
  value: number;
  /** Unit such as '%' or '' or 'HP' */
  unit: string;
  /** Duration in seconds (0 or omitted for permanent buffs) */
  durationSec?: number;
  /** True for permanent max health buffs (always kept even if duplicated) */
  isPermanent?: boolean;
}

export interface Ingredient {
  id: string;
  name: string;
  nameTh: string;
  source: string;
  isGoldenOrLegendary: boolean;
  category: IngredientCategory;
  /** Emoji or short icon tag for visual clarity in dark RPG UI */
  icon?: string;
  buffs: Buff[];
}

export interface CombinedFoodResult {
  ingredients: [Ingredient, Ingredient];
  foodNameTh: string;
  foodNameEn: string;
  rarity: Rarity;
  isDoubleGolden: boolean;
  rarityMultiplier: number;
  goldenMultiplier: number;
  totalMultiplier: number;
  buffs: Array<
    Buff & {
      scaledValue: number;
      fromIngredientId: string;
    }
  >;
}

export interface PresetBuild {
  id: string;
  titleTh: string;
  titleEn: string;
  descriptionTh: string;
  roleTag: string;
  accentColor: string;
  ingredientIds: [string, string];
  recommendedRarity: Rarity;
}
