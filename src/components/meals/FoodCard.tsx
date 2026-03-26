'use client';

import { motion } from 'framer-motion';
import { FoodItem } from '@/types';

interface FoodCardProps {
  food: FoodItem;
  onSelect: (food: FoodItem) => void;
}

const categoryColors: Record<FoodItem['category'], string> = {
  protein: '#FF6B6B',
  carb: '#FFD93D',
  fat: '#FF8C42',
  meal: '#C5F467',
  snack: '#B388FF',
  drink: '#47D4FF',
  supplement: '#FF69B4',
};

export default function FoodCard({ food, onSelect }: FoodCardProps) {
  return (
    <motion.button
      whileTap={{ scale: 0.97 }}
      onClick={() => onSelect(food)}
      className="w-full text-left bg-[#12121A] border border-[#2A2A38] rounded-xl p-3 active:bg-[#1A1A25] transition-colors"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-[#E8E8F0] truncate">
            {food.name}
          </p>
          {food.name_bengali && (
            <p className="text-xs text-[#8888A0] truncate mt-0.5">
              {food.name_bengali}
            </p>
          )}
          <p className="text-xs text-[#5A5A72] mt-1">
            {food.serving_size}
            {food.serving_unit}
          </p>
        </div>
        <span
          className="shrink-0 text-[10px] font-medium px-2 py-0.5 rounded-full"
          style={{
            backgroundColor: `${categoryColors[food.category]}20`,
            color: categoryColors[food.category],
          }}
        >
          {food.category}
        </span>
      </div>

      <div className="flex items-center gap-3 mt-2 pt-2 border-t border-[#2A2A38]">
        <span className="text-xs font-mono text-[#C5F467]">
          {food.calories} cal
        </span>
        <span className="text-xs font-mono text-[#47D4FF]">
          {food.protein}g P
        </span>
        <span className="text-xs font-mono text-[#FFD93D]">
          {food.carbs}g C
        </span>
        <span className="text-xs font-mono text-[#FF8C42]">
          {food.fat}g F
        </span>
      </div>
    </motion.button>
  );
}
