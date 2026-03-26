'use client';

import { useState, useMemo } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Search, Plus, Sparkles, X } from 'lucide-react';
import Link from 'next/link';
import { useAppStore } from '@/stores/useAppStore';
import { MEAL_SLOT_LABELS, MealSlot, FoodItem } from '@/types';
import { FOODS_DATABASE } from '@/lib/foods-data';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import FoodCard from '@/components/meals/FoodCard';
import ServingAdjuster from '@/components/meals/ServingAdjuster';

const MEAL_SLOTS: MealSlot[] = [
  'breakfast',
  'morning_snack',
  'lunch',
  'evening_snack',
  'dinner',
  'late_night',
];

export default function AddMealPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const initialSlot = (searchParams.get('slot') as MealSlot) || 'breakfast';
  const dateParam =
    searchParams.get('date') || new Date().toISOString().split('T')[0];

  const [selectedSlot, setSelectedSlot] = useState<MealSlot>(initialSlot);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFood, setSelectedFood] = useState<FoodItem | null>(null);
  const [isAdjusterOpen, setIsAdjusterOpen] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const { addMealLog, addXP, user } = useAppStore();

  // Get frequent foods and combos
  const frequentFoods = useMemo(
    () => FOODS_DATABASE.filter((f) => f.is_frequent),
    []
  );
  const comboMeals = useMemo(
    () => FOODS_DATABASE.filter((f) => f.is_combo),
    []
  );

  // Fuzzy search
  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const query = searchQuery.toLowerCase().trim();
    return FOODS_DATABASE.filter((food) => {
      const nameMatch = food.name.toLowerCase().includes(query);
      const bengaliMatch = food.name_bengali
        ? food.name_bengali.toLowerCase().includes(query)
        : false;
      const tagMatch = food.tags.some((tag) =>
        tag.toLowerCase().includes(query)
      );
      return nameMatch || bengaliMatch || tagMatch;
    }).slice(0, 20);
  }, [searchQuery]);

  const handleFoodSelect = (food: FoodItem) => {
    setSelectedFood(food);
    setIsAdjusterOpen(true);
  };

  const handleConfirmMeal = (food: FoodItem, servings: number) => {
    const mealLog = {
      id: crypto.randomUUID(),
      user_id: user?.id ?? '',
      date: dateParam,
      meal_slot: selectedSlot,
      food_id: food.id,
      food_name: food.name,
      servings,
      calories: Math.round(food.calories * servings),
      protein: Math.round(food.protein * servings * 10) / 10,
      carbs: Math.round(food.carbs * servings * 10) / 10,
      fat: Math.round(food.fat * servings * 10) / 10,
      logged_at: new Date().toISOString(),
    };

    addMealLog(mealLog);
    addXP(10, `Logged ${food.name}`);
    setIsAdjusterOpen(false);
    setSelectedFood(null);

    // Show success animation
    setShowSuccess(true);
    setTimeout(() => {
      setShowSuccess(false);
      router.push('/meals');
    }, 1200);
  };

  const isSearching = searchQuery.trim().length > 0;

  return (
    <div className="min-h-screen bg-[#0A0A10] pb-28">
      {/* Header */}
      <div className="sticky top-0 z-30 bg-[#0A0A10]/90 backdrop-blur-md border-b border-[#2A2A38]/50">
        <div className="flex items-center gap-3 px-4 py-3 max-w-lg mx-auto">
          <Link href="/meals">
            <motion.div
              whileTap={{ scale: 0.9 }}
              className="p-2 rounded-xl bg-[#1A1A25] border border-[#2A2A38] text-[#8888A0]"
            >
              <ArrowLeft size={20} />
            </motion.div>
          </Link>
          <h1 className="text-lg font-semibold text-[#E8E8F0] font-[family-name:var(--font-space-grotesk)]">
            Add Meal
          </h1>
        </div>
      </div>

      <div className="max-w-lg mx-auto px-4 pt-4 space-y-5">
        {/* Meal Slot Selector */}
        <div>
          <p className="text-xs text-[#8888A0] mb-2 uppercase tracking-wider">
            Meal Slot
          </p>
          <div className="grid grid-cols-3 gap-2">
            {MEAL_SLOTS.map((slot) => (
              <motion.button
                key={slot}
                whileTap={{ scale: 0.95 }}
                onClick={() => setSelectedSlot(slot)}
                className={`py-2.5 px-2 rounded-xl text-xs font-medium transition-colors ${
                  selectedSlot === slot
                    ? 'bg-[#C5F467] text-black'
                    : 'bg-[#1A1A25] text-[#8888A0] border border-[#2A2A38]'
                }`}
              >
                {MEAL_SLOT_LABELS[slot]}
              </motion.button>
            ))}
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[#5A5A72]"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search foods (rice, chicken, dal...)"
            className="w-full bg-[#1A1A25] border border-[#2A2A38] rounded-xl py-3 pl-10 pr-10 text-sm text-[#E8E8F0] placeholder-[#5A5A72] focus:outline-none focus:border-[#C5F467]/50 transition-colors"
          />
          {searchQuery && (
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5A5A72]"
            >
              <X size={16} />
            </motion.button>
          )}
        </div>

        {/* Search Results */}
        {isSearching && (
          <div className="space-y-2">
            <p className="text-xs text-[#8888A0]">
              {searchResults.length} result{searchResults.length !== 1 && 's'}
            </p>
            {searchResults.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-sm text-[#5A5A72]">No foods found</p>
                <p className="text-xs text-[#5A5A72] mt-1">
                  Try a different search term
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {searchResults.map((food) => (
                  <FoodCard
                    key={food.id}
                    food={food}
                    onSelect={handleFoodSelect}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Frequent Foods (hidden during search) */}
        {!isSearching && (
          <>
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Sparkles size={14} className="text-[#C5F467]" />
                <h2 className="text-sm font-semibold text-[#8888A0] uppercase tracking-wider">
                  Frequent Foods
                </h2>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {frequentFoods.slice(0, 8).map((food) => (
                  <motion.button
                    key={food.id}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => handleFoodSelect(food)}
                    className="bg-[#12121A] border border-[#2A2A38] rounded-xl p-3 text-left active:bg-[#1A1A25] transition-colors"
                  >
                    <p className="text-xs font-medium text-[#E8E8F0] truncate">
                      {food.name}
                    </p>
                    <div className="flex items-center gap-2 mt-1.5">
                      <span className="text-[10px] font-mono text-[#C5F467]">
                        {food.calories} cal
                      </span>
                      <span className="text-[10px] font-mono text-[#47D4FF]">
                        {food.protein}g P
                      </span>
                    </div>
                  </motion.button>
                ))}
              </div>
            </div>

            {/* Combo Meals */}
            {comboMeals.length > 0 && (
              <div className="space-y-3">
                <h2 className="text-sm font-semibold text-[#8888A0] uppercase tracking-wider">
                  Combo Meals
                </h2>
                <div className="space-y-2">
                  {comboMeals.map((combo) => (
                    <motion.button
                      key={combo.id}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleFoodSelect(combo)}
                      className="w-full bg-[#12121A] border border-[#2A2A38] rounded-xl p-4 text-left active:bg-[#1A1A25] transition-colors"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="text-sm font-medium text-[#E8E8F0]">
                            {combo.name}
                          </p>
                          {combo.name_bengali && (
                            <p className="text-xs text-[#8888A0] mt-0.5">
                              {combo.name_bengali}
                            </p>
                          )}
                        </div>
                        <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-[#C5F467]/10 text-[#C5F467]">
                          combo
                        </span>
                      </div>
                      <div className="flex items-center gap-3 mt-2">
                        <span className="text-xs font-mono text-[#C5F467]">
                          {combo.calories} cal
                        </span>
                        <span className="text-xs font-mono text-[#47D4FF]">
                          {combo.protein}g P
                        </span>
                        <span className="text-xs font-mono text-[#FFD93D]">
                          {combo.carbs}g C
                        </span>
                        <span className="text-xs font-mono text-[#FF8C42]">
                          {combo.fat}g F
                        </span>
                      </div>
                    </motion.button>
                  ))}
                </div>
              </div>
            )}

            {/* All Foods Browse */}
            <div className="space-y-3">
              <h2 className="text-sm font-semibold text-[#8888A0] uppercase tracking-wider">
                All Foods
              </h2>
              <div className="space-y-2">
                {FOODS_DATABASE.slice(0, 15).map((food) => (
                  <FoodCard
                    key={food.id}
                    food={food}
                    onSelect={handleFoodSelect}
                  />
                ))}
              </div>
              <p className="text-center text-xs text-[#5A5A72] py-2">
                Use search to find more foods from {FOODS_DATABASE.length}+ items
              </p>
            </div>
          </>
        )}

        {/* Add Custom Food placeholder */}
        <div className="pb-4">
          <Button variant="secondary" fullWidth>
            <span className="flex items-center justify-center gap-2">
              <Plus size={16} />
              Add Custom Food
            </span>
          </Button>
        </div>
      </div>

      {/* Serving Adjuster Modal */}
      <ServingAdjuster
        food={selectedFood}
        isOpen={isAdjusterOpen}
        onClose={() => {
          setIsAdjusterOpen(false);
          setSelectedFood(null);
        }}
        onConfirm={handleConfirmMeal}
      />

      {/* Success Toast */}
      <AnimatePresence>
        {showSuccess && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="fixed inset-0 z-[100] flex items-center justify-center pointer-events-none"
          >
            <div className="bg-[#12121A] border border-[#C5F467]/30 rounded-2xl px-8 py-6 shadow-xl shadow-[#C5F467]/10">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 300, damping: 15, delay: 0.1 }}
                className="text-center"
              >
                <div className="text-4xl mb-2">&#10003;</div>
                <p className="text-sm font-semibold text-[#C5F467]">
                  Meal Logged!
                </p>
                <p className="text-xs text-[#8888A0] mt-1">+10 XP</p>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
