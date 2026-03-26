'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { FoodItem } from '@/types';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';

interface ServingAdjusterProps {
  food: FoodItem | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (food: FoodItem, servings: number) => void;
}

const SERVING_STEPS = [0.5, 1, 1.5, 2, 2.5, 3];

export default function ServingAdjuster({
  food,
  isOpen,
  onClose,
  onConfirm,
}: ServingAdjusterProps) {
  const [servings, setServings] = useState(1);

  if (!food) return null;

  const adjustedCalories = Math.round(food.calories * servings);
  const adjustedProtein = Math.round(food.protein * servings * 10) / 10;
  const adjustedCarbs = Math.round(food.carbs * servings * 10) / 10;
  const adjustedFat = Math.round(food.fat * servings * 10) / 10;

  const handleClose = () => {
    setServings(1);
    onClose();
  };

  const handleConfirm = () => {
    onConfirm(food, servings);
    setServings(1);
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Adjust Serving">
      <div className="space-y-5">
        {/* Food info */}
        <div>
          <h3 className="text-base font-semibold text-[#E8E8F0]">
            {food.name}
          </h3>
          {food.name_bengali && (
            <p className="text-sm text-[#8888A0] mt-0.5">{food.name_bengali}</p>
          )}
          <p className="text-xs text-[#5A5A72] mt-1">
            1 serving = {food.serving_size}
            {food.serving_unit}
          </p>
        </div>

        {/* Serving selector */}
        <div>
          <p className="text-xs text-[#8888A0] mb-3">Servings</p>
          <div className="flex items-center gap-2">
            {SERVING_STEPS.map((step) => (
              <motion.button
                key={step}
                whileTap={{ scale: 0.95 }}
                onClick={() => setServings(step)}
                className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  servings === step
                    ? 'bg-[#C5F467] text-black'
                    : 'bg-[#1A1A25] text-[#8888A0] border border-[#2A2A38]'
                }`}
              >
                {step}x
              </motion.button>
            ))}
          </div>

          {/* Slider */}
          <div className="mt-3">
            <input
              type="range"
              min="0.5"
              max="3"
              step="0.5"
              value={servings}
              onChange={(e) => setServings(parseFloat(e.target.value))}
              className="w-full h-2 rounded-full appearance-none bg-[#1A1A25] accent-[#C5F467] cursor-pointer"
            />
          </div>
        </div>

        {/* Live macros */}
        <div className="bg-[#1A1A25] rounded-xl p-4 space-y-3">
          <p className="text-xs text-[#8888A0] font-medium uppercase tracking-wider">
            Adjusted Macros
          </p>
          <div className="grid grid-cols-2 gap-3">
            <div className="flex items-center justify-between">
              <span className="text-xs text-[#8888A0]">Calories</span>
              <span className="text-sm font-mono font-semibold text-[#C5F467]">
                {adjustedCalories}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-[#8888A0]">Protein</span>
              <span className="text-sm font-mono font-semibold text-[#47D4FF]">
                {adjustedProtein}g
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-[#8888A0]">Carbs</span>
              <span className="text-sm font-mono font-semibold text-[#FFD93D]">
                {adjustedCarbs}g
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-[#8888A0]">Fat</span>
              <span className="text-sm font-mono font-semibold text-[#FF8C42]">
                {adjustedFat}g
              </span>
            </div>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex gap-3 pt-1">
          <Button variant="secondary" onClick={handleClose} fullWidth>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleConfirm} fullWidth>
            Add ({servings}x)
          </Button>
        </div>
      </div>
    </Modal>
  );
}
