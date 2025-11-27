"use client";

import { TemplateConfig } from "@/types/template-builder";
import { useState } from "react";
import { Palette, Type, Layout, Space } from "lucide-react";

interface StyleCustomizationPanelProps {
  config: TemplateConfig;
  onChange: (config: TemplateConfig) => void;
}

export default function StyleCustomizationPanel({ config, onChange }: StyleCustomizationPanelProps) {
  const [activeTab, setActiveTab] = useState<"colors" | "typography" | "layout" | "spacing">("colors");

  const updateConfig = (section: keyof TemplateConfig, key: string, value: string) => {
    onChange({
      ...config,
      [section]: {
        ...config[section],
        [key]: value
      }
    });
  };

  const tabs = [
    { id: "colors" as const, label: "Màu sắc", icon: Palette },
    { id: "typography" as const, label: "Font chữ", icon: Type },
    { id: "layout" as const, label: "Bố cục", icon: Layout },
    { id: "spacing" as const, label: "Khoảng cách", icon: Space }
  ];

  return (
    <div className="flex flex-col h-full">
      {/* Tabs */}
      <div className="border-b border-gray-200 bg-white flex flex-wrap">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`
                flex-1 flex flex-col items-center gap-1 py-2.5 px-2 text-xs font-medium
                transition-colors border-b-2 min-w-[60px]
                ${activeTab === tab.id 
                  ? 'border-blue-600 text-blue-600 bg-blue-50' 
                  : 'border-transparent text-gray-600 hover:bg-gray-50'
                }
              `}
            >
              <Icon className="w-4 h-4" />
              <span className="text-[10px]">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4">
        {activeTab === "colors" && <ColorsTab config={config} updateConfig={updateConfig} />}
        {activeTab === "typography" && <TypographyTab config={config} updateConfig={updateConfig} />}
        {activeTab === "layout" && <LayoutTab config={config} updateConfig={updateConfig} />}
        {activeTab === "spacing" && <SpacingTab config={config} updateConfig={updateConfig} />}
      </div>
    </div>
  );
}

// Colors Tab
function ColorsTab({ config, updateConfig }: { config: TemplateConfig; updateConfig: (section: keyof TemplateConfig, key: string, value: string) => void }) {
  const colors = [
    { key: "primary", label: "Màu chính", description: "Tiêu đề, border" },
    { key: "secondary", label: "Màu phụ", description: "Subtitle, meta" },
    { key: "accent", label: "Màu nhấn", description: "Highlights, links" },
    { key: "text", label: "Chữ chính", description: "Nội dung text" },
    { key: "textLight", label: "Chữ nhạt", description: "Meta, secondary text" },
    { key: "background", label: "Nền", description: "Background color" },
    { key: "border", label: "Viền", description: "Borders, dividers" }
  ];

  return (
    <div className="space-y-4">
      {colors.map((color) => (
        <div key={color.key} className="space-y-2">
          <label className="block">
            <span className="text-sm font-semibold text-gray-900">{color.label}</span>
            <span className="block text-xs text-gray-600 mt-1">{color.description}</span>
          </label>
          <div className="flex gap-2">
            <input
              type="color"
              value={config.colors[color.key as keyof typeof config.colors]}
              onChange={(e) => updateConfig("colors", color.key, e.target.value)}
              className="w-16 h-10 rounded cursor-pointer border border-gray-300"
            />
            <input
              type="text"
              value={config.colors[color.key as keyof typeof config.colors]}
              onChange={(e) => updateConfig("colors", color.key, e.target.value)}
              className="flex-1 px-3 py-2 border border-gray-300 rounded text-sm font-mono"
              placeholder="#000000"
            />
          </div>
        </div>
      ))}
    </div>
  );
}

// Typography Tab
function TypographyTab({ config, updateConfig }: { config: TemplateConfig; updateConfig: (section: keyof TemplateConfig, key: string, value: string) => void }) {
  const fonts = [
    "Inter", "Roboto", "Open Sans", "Montserrat", "Lato", 
    "Poppins", "Raleway", "Source Sans Pro", "Nunito", "Playfair Display"
  ];

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-semibold text-gray-900 mb-2">
          Font Tiêu Đề
        </label>
        <select
          value={config.typography.headingFont}
          onChange={(e) => updateConfig("typography", "headingFont", e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded"
        >
          {fonts.map(font => (
            <option key={font} value={font}>{font}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-900 mb-2">
          Font Nội Dung
        </label>
        <select
          value={config.typography.bodyFont}
          onChange={(e) => updateConfig("typography", "bodyFont", e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded"
        >
          {fonts.map(font => (
            <option key={font} value={font}>{font}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-900 mb-2">
          Kích Thước Tiêu Đề: {config.typography.headingSize}
        </label>
        <input
          type="range"
          min="18"
          max="36"
          value={parseInt(config.typography.headingSize)}
          onChange={(e) => updateConfig("typography", "headingSize", `${e.target.value}px`)}
          className="w-full"
        />
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-900 mb-2">
          Kích Thước Nội Dung: {config.typography.bodySize}
        </label>
        <input
          type="range"
          min="12"
          max="18"
          value={parseInt(config.typography.bodySize)}
          onChange={(e) => updateConfig("typography", "bodySize", `${e.target.value}px`)}
          className="w-full"
        />
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-900 mb-2">
          Line Height: {config.typography.lineHeight}
        </label>
        <input
          type="range"
          min="1.2"
          max="2.0"
          step="0.1"
          value={parseFloat(config.typography.lineHeight)}
          onChange={(e) => updateConfig("typography", "lineHeight", e.target.value)}
          className="w-full"
        />
      </div>
    </div>
  );
}

// Layout Tab
function LayoutTab({ config, updateConfig }: { config: TemplateConfig; updateConfig: (section: keyof TemplateConfig, key: string, value: string) => void }) {
  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-semibold text-gray-900 mb-3">
          Kiểu Bố Cục
        </label>
        <div className="space-y-2">
          {[
            { value: "single-column", label: "1 Cột", desc: "Toàn bộ nội dung 1 cột" },
            { value: "two-column", label: "2 Cột", desc: "Chia làm 2 cột" },
            { value: "three-column", label: "3 Cột", desc: "Chia làm 3 cột" }
          ].map(layout => (
            <label
              key={layout.value}
              className={`
                flex items-start gap-3 p-3 border-2 rounded-lg cursor-pointer
                transition-all
                ${config.layout.type === layout.value 
                  ? 'border-blue-600 bg-blue-50' 
                  : 'border-gray-200 hover:border-gray-300'
                }
              `}
            >
              <input
                type="radio"
                name="layout"
                value={layout.value}
                checked={config.layout.type === layout.value}
                onChange={(e) => updateConfig("layout", "type", e.target.value)}
                className="mt-1"
              />
              <div>
                <div className="font-medium text-gray-900">{layout.label}</div>
                <div className="text-xs text-gray-600 mt-1">{layout.desc}</div>
              </div>
            </label>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-900 mb-2">
          Độ Rộng Tối Đa
        </label>
        <input
          type="text"
          value={config.layout.maxWidth}
          onChange={(e) => updateConfig("layout", "maxWidth", e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded"
          placeholder="800px"
        />
      </div>
    </div>
  );
}

// Spacing Tab
function SpacingTab({ config, updateConfig }: { config: TemplateConfig; updateConfig: (section: keyof TemplateConfig, key: string, value: string) => void }) {
  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-semibold text-gray-900 mb-2">
          Khoảng Cách Sections: {config.spacing.sectionGap}
        </label>
        <input
          type="range"
          min="12"
          max="48"
          value={parseInt(config.spacing.sectionGap)}
          onChange={(e) => updateConfig("spacing", "sectionGap", `${e.target.value}px`)}
          className="w-full"
        />
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-900 mb-2">
          Padding Trang: {config.spacing.padding}
        </label>
        <input
          type="range"
          min="24"
          max="80"
          value={parseInt(config.spacing.padding)}
          onChange={(e) => updateConfig("spacing", "padding", `${e.target.value}px`)}
          className="w-full"
        />
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-900 mb-2">
          Margin: {config.spacing.margin}
        </label>
        <input
          type="range"
          min="8"
          max="32"
          value={parseInt(config.spacing.margin)}
          onChange={(e) => updateConfig("spacing", "margin", `${e.target.value}px`)}
          className="w-full"
        />
      </div>
    </div>
  );
}
