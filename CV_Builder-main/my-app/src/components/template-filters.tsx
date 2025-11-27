"use client";

import { TEMPLATE_CATEGORIES, TEMPLATE_STYLES } from "@/types/template";
import { X } from "lucide-react";

interface TemplateFiltersProps {
  selectedCategory: string | null;
  selectedStyle: string | null;
  showPremium: boolean | null;
  onCategoryChange: (category: string | null) => void;
  onStyleChange: (style: string | null) => void;
  onPremiumChange: (premium: boolean | null) => void;
  onClearFilters: () => void;
}

export default function TemplateFilters({
  selectedCategory,
  selectedStyle,
  showPremium,
  onCategoryChange,
  onStyleChange,
  onPremiumChange,
  onClearFilters,
}: TemplateFiltersProps) {
  const hasActiveFilters = selectedCategory || selectedStyle || showPremium !== null;

  return (
    <div className="w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-lg text-gray-900 dark:text-white">Bộ lọc</h3>
        {hasActiveFilters && (
          <button
            onClick={onClearFilters}
            className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 flex items-center gap-1"
          >
            <X className="w-4 h-4" />
            Xóa
          </button>
        )}
      </div>

      {/* Category Filter */}
      <div>
        <h4 className="font-medium text-sm text-gray-700 dark:text-gray-300 mb-3">Danh mục</h4>
        <div className="space-y-2">
          {TEMPLATE_CATEGORIES.map((category) => (
            <label
              key={category}
              className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 p-2 rounded transition-colors"
            >
              <input
                type="radio"
                name="category"
                checked={selectedCategory === category}
                onChange={() => onCategoryChange(category)}
                className="w-4 h-4 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700 dark:text-gray-300">{category}</span>
            </label>
          ))}
          {selectedCategory && (
            <button
              onClick={() => onCategoryChange(null)}
              className="text-xs text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 ml-6"
            >
              Hiện tất cả
            </button>
          )}
        </div>
      </div>

      {/* Style Filter */}
      <div>
        <h4 className="font-medium text-sm text-gray-700 dark:text-gray-300 mb-3">Phong cách</h4>
        <div className="space-y-2">
          {TEMPLATE_STYLES.map((style) => (
            <label
              key={style}
              className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 p-2 rounded transition-colors"
            >
              <input
                type="radio"
                name="style"
                checked={selectedStyle === style}
                onChange={() => onStyleChange(style)}
                className="w-4 h-4 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700 dark:text-gray-300 capitalize">{style}</span>
            </label>
          ))}
          {selectedStyle && (
            <button
              onClick={() => onStyleChange(null)}
              className="text-xs text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 ml-6"
            >
              Hiện tất cả
            </button>
          )}
        </div>
      </div>

      {/* Premium Filter */}
      <div>
        <h4 className="font-medium text-sm text-gray-700 dark:text-gray-300 mb-3">Loại</h4>
        <div className="space-y-2">
          <label className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 p-2 rounded transition-colors">
            <input
              type="radio"
              name="premium"
              checked={showPremium === false}
              onChange={() => onPremiumChange(false)}
              className="w-4 h-4 text-blue-600 focus:ring-blue-500"
            />
            <span className="text-sm text-gray-700 dark:text-gray-300">Miễn phí</span>
          </label>
          <label className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 p-2 rounded transition-colors">
            <input
              type="radio"
              name="premium"
              checked={showPremium === true}
              onChange={() => onPremiumChange(true)}
              className="w-4 h-4 text-blue-600 focus:ring-blue-500"
            />
            <span className="text-sm text-gray-700 dark:text-gray-300">Premium</span>
          </label>
          {showPremium !== null && (
            <button
              onClick={() => onPremiumChange(null)}
              className="text-xs text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 ml-6"
            >
              Hiện tất cả
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
