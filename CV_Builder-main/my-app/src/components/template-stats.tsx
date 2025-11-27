"use client";

import { Template } from "@/types/template";
import { FileText, Crown, Users, TrendingUp } from "lucide-react";

interface TemplateStatsProps {
  templates: Template[];
}

export function TemplateStats({ templates }: TemplateStatsProps) {
  const totalTemplates = templates.length;
  const premiumTemplates = templates.filter((t) => t.isPremium).length;
  const freeTemplates = totalTemplates - premiumTemplates;
  
  // Count by category
  const categoryCount = templates.reduce((acc, t) => {
    acc[t.category] = (acc[t.category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  
  const mostPopularCategory = Object.entries(categoryCount).sort(
    ([, a], [, b]) => b - a
  )[0]?.[0] || "N/A";

  const stats = [
    {
      label: "Tổng Templates",
      value: totalTemplates,
      icon: FileText,
      color: "blue",
      bgColor: "bg-blue-100",
      textColor: "text-blue-600",
    },
    {
      label: "Templates Premium",
      value: premiumTemplates,
      icon: Crown,
      color: "yellow",
      bgColor: "bg-yellow-100",
      textColor: "text-yellow-600",
    },
    {
      label: "Templates Miễn phí",
      value: freeTemplates,
      icon: Users,
      color: "green",
      bgColor: "bg-green-100",
      textColor: "text-green-600",
    },
    {
      label: "Danh mục phổ biến",
      value: mostPopularCategory,
      icon: TrendingUp,
      color: "purple",
      bgColor: "bg-purple-100",
      textColor: "text-purple-600",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {stats.map((stat, index) => {
        const Icon = stat.icon;
        return (
          <div
            key={index}
            className="bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">{stat.label}</p>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
              </div>
              <div className={`${stat.bgColor} p-3 rounded-lg`}>
                <Icon className={`w-6 h-6 ${stat.textColor}`} />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default TemplateStats;
