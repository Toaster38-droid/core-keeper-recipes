import { useMemo, useState } from 'react';
import {
  BookOpen,
  Compass,
  Filter,
  Pickaxe,
  Search,
  Sparkles,
  Swords,
  Wand2,
  X,
} from 'lucide-react';
import ingredientsData from './data/ingredients.json';
import { PRESET_BUILDS } from './data/presets';
import type { Ingredient, IngredientCategory, Rarity } from './types/cooking';
import { RecipeCombiner } from './components/RecipeCombiner';
import { IngredientCard } from './components/IngredientCard';
import { PresetBuilds } from './components/PresetBuilds';

const INGREDIENTS = ingredientsData as Ingredient[];

type CategoryFilter = 'ALL' | IngredientCategory;

interface SubBuffChip {
  id: string;
  label: string;
  matchTypes: string[];
}

const SUB_BUFF_CHIPS: SubBuffChip[] = [
  { id: 'crit', label: 'Crit (คริติคอล)', matchTypes: ['crit_chance', 'crit_damage'] },
  { id: 'attack_speed', label: 'Attack Speed', matchTypes: ['attack_speed'] },
  { id: 'magic_barrier', label: 'Magic Barrier', matchTypes: ['magic_barrier'] },
  { id: 'mining', label: 'Mining (ขุดแร่)', matchTypes: ['mining_damage'] },
  {
    id: 'immune',
    label: 'Immune (กันสถานะ)',
    matchTypes: ['immune_poison', 'immune_burn', 'immune_acid'],
  },
  { id: 'hp', label: 'Max HP (เลือด)', matchTypes: ['max_health', 'perm_max_health'] },
  { id: 'speed', label: 'Speed (ความเร็ว)', matchTypes: ['move_speed'] },
  { id: 'armor', label: 'Armor (เกราะ)', matchTypes: ['armor'] },
];

export function App() {
  // Combiner state
  const [slotA, setSlotA] = useState<Ingredient | null>(INGREDIENTS[0] ?? null);
  const [slotB, setSlotB] = useState<Ingredient | null>(INGREDIENTS[2] ?? null);
  const [activeSlot, setActiveSlot] = useState<'A' | 'B'>('A');
  const [rarity, setRarity] = useState<Rarity>('Regular');

  // Navigation & filter state
  const [activeTab, setActiveTab] = useState<'database' | 'presets'>('database');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('ALL');
  const [selectedBuffChips, setSelectedBuffChips] = useState<string[]>([]);
  const [onlyGolden, setOnlyGolden] = useState(false);

  const ingredientsById = useMemo(() => {
    return Object.fromEntries(INGREDIENTS.map((ing) => [ing.id, ing]));
  }, []);

  const toggleBuffChip = (chipId: string) => {
    setSelectedBuffChips((prev) =>
      prev.includes(chipId) ? prev.filter((id) => id !== chipId) : [...prev, chipId]
    );
  };

  const filteredIngredients = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return INGREDIENTS.filter((ing) => {
      if (categoryFilter !== 'ALL' && ing.category !== categoryFilter) {
        return false;
      }

      if (onlyGolden && !ing.isGoldenOrLegendary) {
        return false;
      }

      if (selectedBuffChips.length > 0) {
        const activeMatchTypes = selectedBuffChips.flatMap(
          (chipId) => SUB_BUFF_CHIPS.find((c) => c.id === chipId)?.matchTypes ?? []
        );
        const hasMatchingBuff = ing.buffs.some((b) => activeMatchTypes.includes(b.type));
        if (!hasMatchingBuff) return false;
      }

      if (q) {
        const matchesText =
          ing.nameTh.toLowerCase().includes(q) ||
          ing.name.toLowerCase().includes(q) ||
          ing.source.toLowerCase().includes(q) ||
          ing.buffs.some(
            (b) =>
              b.labelTh.toLowerCase().includes(q) ||
              b.label.toLowerCase().includes(q) ||
              b.type.toLowerCase().includes(q)
          );
        if (!matchesText) return false;
      }

      return true;
    });
  }, [searchQuery, categoryFilter, selectedBuffChips, onlyGolden]);

  const handleAddToSlot = (ingredient: Ingredient) => {
    if (activeSlot === 'A') {
      setSlotA(ingredient);
      setActiveSlot('B');
    } else {
      setSlotB(ingredient);
      setActiveSlot('A');
    }
  };

  const handleApplyPreset = (ingA: Ingredient, ingB: Ingredient, recommendedRarity: Rarity) => {
    setSlotA(ingA);
    setSlotB(ingB);
    setRarity(recommendedRarity);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resetFilters = () => {
    setSearchQuery('');
    setCategoryFilter('ALL');
    setSelectedBuffChips([]);
    setOnlyGolden(false);
  };

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    categoryFilter !== 'ALL' ||
    selectedBuffChips.length > 0 ||
    onlyGolden;

  return (
    <div className="min-h-screen text-stone-100">
      {/* Top RPG Header */}
      <header className="border-b border-amber-900/30 bg-[#0f1118]/90 backdrop-blur-md sticky top-0 z-30">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-500/40 bg-gradient-to-br from-amber-500/25 to-orange-600/15 text-amber-400 shadow-lg shadow-amber-950/30">
              <Pickaxe className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-rpg text-lg font-bold tracking-wide text-amber-200 sm:text-xl">
                Core Keeper Cooking DB
              </h1>
              <p className="text-xs text-stone-400">
                ฐานข้อมูลวัตถุดิบทำอาหาร &amp; ตัวคำนวณสูตรฉบับภาษาไทย
              </p>
            </div>
          </div>

          {/* Mode Switcher */}
          <nav className="flex items-center gap-1.5 rounded-xl border border-stone-800 bg-stone-950/80 p-1">
            <button
              type="button"
              onClick={() => setActiveTab('database')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                activeTab === 'database'
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                  : 'text-stone-400 hover:text-stone-200'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" />
              วัตถุดิบ ({INGREDIENTS.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('presets')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                activeTab === 'presets'
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                  : 'text-stone-400 hover:text-stone-200'
              }`}
            >
              <Compass className="h-3.5 w-3.5" />
              สูตรแนะนำตามสาย ({PRESET_BUILDS.length})
            </button>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
        {/* Recipe Combiner Simulator */}
        <RecipeCombiner
          slotA={slotA}
          slotB={slotB}
          rarity={rarity}
          activeSlot={activeSlot}
          onSelectActiveSlot={setActiveSlot}
          onClearSlot={(slot) => (slot === 'A' ? setSlotA(null) : setSlotB(null))}
          onClearAll={() => {
            setSlotA(null);
            setSlotB(null);
            setActiveSlot('A');
          }}
          onChangeRarity={setRarity}
        />

        {activeTab === 'presets' ? (
          <PresetBuilds
            presets={PRESET_BUILDS}
            ingredientsById={ingredientsById}
            onApplyPreset={handleApplyPreset}
          />
        ) : (
          <section className="space-y-4">
            {/* Search & Filters Card */}
            <div className="rounded-2xl border border-stone-800 bg-[#13151d]/90 p-4 space-y-4">
              {/* Search Bar */}
              <div className="relative">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ค้นหาชื่อวัตถุดิบ (ไทย/อังกฤษ), แหล่งที่มา หรือชื่อบัฟ เช่น คริติคอล, Mining, ฮาร์ตเบอร์รี..."
                  className="w-full rounded-xl border border-stone-700/80 bg-stone-950/80 py-2.5 pl-10 pr-10 text-sm text-stone-100 placeholder-stone-500 outline-none transition focus:border-amber-500/70 focus:ring-2 focus:ring-amber-500/20"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-stone-400 hover:bg-stone-800 hover:text-stone-200"
                    aria-label="ล้างคำค้นหา"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              {/* Main Category Buttons */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="mr-1 inline-flex items-center gap-1 text-xs font-semibold text-stone-400">
                  <Filter className="h-3.5 w-3.5" />
                  หมวดหมู่:
                </span>
                <button
                  type="button"
                  onClick={() => setCategoryFilter('ALL')}
                  className={`rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition ${
                    categoryFilter === 'ALL'
                      ? 'border-amber-500/60 bg-amber-500/20 text-amber-200'
                      : 'border-stone-800 bg-stone-900 text-stone-400 hover:border-stone-700 hover:text-stone-200'
                  }`}
                >
                  ทั้งหมด
                </button>
                <button
                  type="button"
                  onClick={() => setCategoryFilter('ATK')}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition ${
                    categoryFilter === 'ATK'
                      ? 'border-rose-500/60 bg-rose-500/20 text-rose-200'
                      : 'border-stone-800 bg-stone-900 text-stone-400 hover:border-stone-700 hover:text-stone-200'
                  }`}
                >
                  <Swords className="h-3.5 w-3.5" />
                  ATK (กายภาพ/ดาเมจ)
                </button>
                <button
                  type="button"
                  onClick={() => setCategoryFilter('MAG')}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition ${
                    categoryFilter === 'MAG'
                      ? 'border-violet-500/60 bg-violet-500/20 text-violet-200'
                      : 'border-stone-800 bg-stone-900 text-stone-400 hover:border-stone-700 hover:text-stone-200'
                  }`}
                >
                  <Wand2 className="h-3.5 w-3.5" />
                  MAG (เวทมนตร์)
                </button>
                <button
                  type="button"
                  onClick={() => setCategoryFilter('OTHER')}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition ${
                    categoryFilter === 'OTHER'
                      ? 'border-emerald-500/60 bg-emerald-500/20 text-emerald-200'
                      : 'border-stone-800 bg-stone-900 text-stone-400 hover:border-stone-700 hover:text-stone-200'
                  }`}
                >
                  <Pickaxe className="h-3.5 w-3.5" />
                  อื่นๆ (HP/ป้องกัน/ขุด/ความเร็ว/กันสถานะ)
                </button>
              </div>

              {/* Sub-buff Filter Chips */}
              <div className="flex flex-wrap items-center gap-1.5 border-t border-stone-800/80 pt-3">
                <span className="mr-1 text-xs font-semibold text-stone-400">กรองบัฟย่อย:</span>
                {SUB_BUFF_CHIPS.map((chip) => {
                  const active = selectedBuffChips.includes(chip.id);
                  return (
                    <button
                      key={chip.id}
                      type="button"
                      onClick={() => toggleBuffChip(chip.id)}
                      className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                        active
                          ? 'border-amber-400/70 bg-amber-500/20 text-amber-200'
                          : 'border-stone-800 bg-stone-950/70 text-stone-400 hover:border-stone-700 hover:text-stone-200'
                      }`}
                    >
                      {chip.label}
                    </button>
                  );
                })}

                <button
                  type="button"
                  onClick={() => setOnlyGolden((prev) => !prev)}
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
                    onlyGolden
                      ? 'border-amber-400 bg-amber-500/25 text-amber-200'
                      : 'border-stone-800 bg-stone-950/70 text-stone-400 hover:border-amber-500/40 hover:text-amber-300'
                  }`}
                >
                  <Sparkles className="h-3 w-3" />
                  Golden / Legendary
                </button>

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="ml-auto text-xs font-medium text-rose-400 hover:text-rose-300"
                  >
                    ล้างตัวกรองทั้งหมด
                  </button>
                )}
              </div>
            </div>

            {/* Results Count */}
            <div className="flex items-center justify-between text-xs text-stone-400">
              <span>
                แสดงวัตถุดิบ <strong className="text-stone-200">{filteredIngredients.length}</strong>{' '}
                จากทั้งหมด {INGREDIENTS.length} ชิ้น
              </span>
              <span className="hidden sm:inline">
                คลิก &quot;ใส่หม้อปรุง&quot; เพื่อส่งเข้าช่องที่ {activeSlot === 'A' ? '1' : '2'}
              </span>
            </div>

            {/* Ingredients Grid */}
            {filteredIngredients.length > 0 ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {filteredIngredients.map((ing) => (
                  <IngredientCard
                    key={ing.id}
                    ingredient={ing}
                    inSlotA={slotA?.id === ing.id}
                    inSlotB={slotB?.id === ing.id}
                    onAddToActiveSlot={handleAddToSlot}
                  />
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-stone-800 bg-stone-950/40 py-12 text-center">
                <p className="text-sm font-semibold text-stone-300">
                  ไม่พบวัตถุดิบที่ตรงกับเงื่อนไขการค้นหา
                </p>
                <p className="mt-1 text-xs text-stone-500">
                  ลองเปลี่ยนคำค้นหา หรือกดล้างตัวกรองเพื่อดูวัตถุดิบทั้งหมด
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-4 rounded-xl border border-stone-700 bg-stone-800 px-4 py-2 text-xs font-semibold text-stone-200 hover:bg-stone-700"
                >
                  ล้างตัวกรอง
                </button>
              </div>
            )}
          </section>
        )}
      </main>

      <footer className="mt-12 border-t border-stone-800/80 py-6 text-center text-xs text-stone-500">
        <p>Core Keeper Cooking DB • สร้างด้วย React, TypeScript และ Tailwind CSS • พร้อม Deploy บน Cloudflare Pages</p>
      </footer>
    </div>
  );
}

export default App;
