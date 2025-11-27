"use client";

import { TemplateSection } from "@/types/template-builder";
import { Trash2, Eye, EyeOff, Settings, GripVertical } from "lucide-react";

interface SectionsListProps {
  sections: TemplateSection[];
  onRemove: (sectionId: string) => void;
  onUpdate: (sectionId: string, updates: Partial<TemplateSection>) => void;
  onEdit: (section: TemplateSection) => void;
}

export default function SectionsList({ sections, onRemove, onUpdate, onEdit }: SectionsListProps) {
  const getSectionLabel = (type: string): string => {
    const labels: Record<string, string> = {
      header: "Header",
      summary: "Professional Summary",
      experience: "Work Experience",
      education: "Education",
      skills: "Skills",
      projects: "Projects",
      awards: "Awards & Achievements",
      languages: "Languages",
      certifications: "Certifications"
    };
    return labels[type] || type;
  };

  const getSectionIcon = (type: string): string => {
    const icons: Record<string, string> = {
      header: "📋",
      summary: "📝",
      experience: "💼",
      education: "🎓",
      skills: "⚡",
      projects: "🚀",
      awards: "🏆",
      languages: "🌐",
      certifications: "📜"
    };
    return icons[type] || "📄";
  };

  if (sections.length === 0) {
    return (
      <div className="p-6 text-center">
        <div className="text-5xl mb-3">📄</div>
        <p className="text-sm text-gray-600">
          Chưa có mục nào. <br />
          Drag từ tab bên để thêm.
        </p>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-2">
      {sections.map((section, index) => (
        <div
          key={section.id}
          className={`
            group relative p-3 rounded-lg border transition-all
            ${section.visible 
              ? 'bg-white border-gray-200 hover:border-blue-300 hover:shadow-sm' 
              : 'bg-gray-50 border-gray-300 opacity-60'
            }
          `}
        >
          {/* Drag Handle */}
          <div className="absolute left-1 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity">
            <GripVertical className="w-4 h-4 text-gray-400 cursor-grab" />
          </div>

          <div className="flex items-center gap-2 pl-4">
            {/* Icon & Title */}
            <div className="flex items-center gap-2 flex-1 min-w-0">
              <span className="text-lg">{getSectionIcon(section.type)}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-gray-400">#{index + 1}</span>
                  <h3 className="text-sm font-semibold text-gray-900 truncate">
                    {getSectionLabel(section.type)}
                  </h3>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-1">
              <button
                onClick={() => onUpdate(section.id, { visible: !section.visible })}
                className="p-1.5 hover:bg-gray-100 rounded transition-colors"
                title={section.visible ? "Ẩn" : "Hiện"}
              >
                {section.visible ? (
                  <Eye className="w-3.5 h-3.5 text-gray-600" />
                ) : (
                  <EyeOff className="w-3.5 h-3.5 text-gray-400" />
                )}
              </button>

              <button
                onClick={() => onEdit(section)}
                className="p-1.5 hover:bg-blue-100 rounded transition-colors"
                title="Chỉnh sửa"
              >
                <Settings className="w-3.5 h-3.5 text-blue-600" />
              </button>

              <button
                onClick={() => onRemove(section.id)}
                className="p-1.5 hover:bg-red-100 rounded transition-colors"
                title="Xóa"
              >
                <Trash2 className="w-3.5 h-3.5 text-red-600" />
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
