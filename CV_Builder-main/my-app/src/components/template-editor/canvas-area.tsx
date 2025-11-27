"use client";

import { useDroppable, useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { TemplateSection } from "@/types/template-builder";
import { Trash2, Eye, EyeOff, GripVertical, Settings } from "lucide-react";

interface CanvasAreaProps {
  sections: TemplateSection[];
  onRemove: (sectionId: string) => void;
  onUpdate: (sectionId: string, updates: Partial<TemplateSection>) => void;
}

export default function CanvasArea({ sections, onRemove, onUpdate }: CanvasAreaProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: "canvas-droppable"
  });

  return (
    <div className="flex-1 bg-gray-50 overflow-y-auto p-6">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-sm border-2 border-gray-200 min-h-[600px]">
          {/* Canvas Header */}
          <div className="border-b border-gray-200 p-4 bg-gray-50">
            <h2 className="text-lg font-bold text-gray-900">📄 Template Canvas</h2>
            <p className="text-sm text-gray-600 mt-1">
              {sections.length} sections • Drag sections vào đây để bắt đầu
            </p>
          </div>

          {/* Drop Zone */}
          <div
            ref={setNodeRef}
            className={`
              p-6 min-h-[500px] transition-colors
              ${isOver ? 'bg-blue-50 border-2 border-blue-400 border-dashed' : ''}
            `}
          >
            {sections.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-96 text-center">
                <div className="text-6xl mb-4">👆</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  Bắt đầu tạo template
                </h3>
                <p className="text-gray-600 max-w-md">
                  Drag các sections từ sidebar bên trái vào đây để xây dựng template CV của bạn
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {sections.map((section, index) => (
                  <SortableSection
                    key={section.id}
                    section={section}
                    index={index}
                    onRemove={onRemove}
                    onUpdate={onUpdate}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

interface SortableSectionProps {
  section: TemplateSection;
  index: number;
  onRemove: (sectionId: string) => void;
  onUpdate: (sectionId: string, updates: Partial<TemplateSection>) => void;
}

function SortableSection({ section, index, onRemove, onUpdate }: SortableSectionProps) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: section.id,
    data: section
  });

  const style = {
    transform: CSS.Translate.toString(transform),
    opacity: isDragging ? 0.5 : 1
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

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`
        group relative bg-white border-2 rounded-lg
        transition-all duration-200
        ${section.visible ? 'border-gray-200' : 'border-gray-300 bg-gray-50 opacity-60'}
        ${isDragging ? 'shadow-xl scale-105 border-blue-400' : 'hover:border-blue-300 hover:shadow-md'}
      `}
    >
      {/* Section Header */}
      <div className="flex items-center gap-3 p-4">
        {/* Drag Handle */}
        <div
          {...attributes}
          {...listeners}
          className="cursor-grab active:cursor-grabbing p-2 hover:bg-gray-100 rounded transition-colors"
        >
          <GripVertical className="w-5 h-5 text-gray-400" />
        </div>

        {/* Section Info */}
        <div className="flex items-center gap-3 flex-1">
          <div className="text-2xl">{getSectionIcon(section.type)}</div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-gray-500">#{index + 1}</span>
              <h3 className="font-semibold text-gray-900">{getSectionLabel(section.type)}</h3>
            </div>
            <p className="text-xs text-gray-600 mt-1">
              {Object.keys(section.config).length} cấu hình đã thiết lập
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => onUpdate(section.id, { visible: !section.visible })}
            className="p-2 hover:bg-gray-100 rounded transition-colors"
            title={section.visible ? "Ẩn section" : "Hiện section"}
          >
            {section.visible ? (
              <Eye className="w-4 h-4 text-gray-600" />
            ) : (
              <EyeOff className="w-4 h-4 text-gray-400" />
            )}
          </button>

          <button
            onClick={() => {
              // Trigger edit modal - will be handled by parent
              const event = new CustomEvent('editSection', { detail: section });
              window.dispatchEvent(event);
            }}
            className="p-2 hover:bg-blue-100 rounded transition-colors"
            title="Chỉnh sửa section"
          >
            <Settings className="w-4 h-4 text-blue-600" />
          </button>

          <button
            onClick={() => onRemove(section.id)}
            className="p-2 hover:bg-red-100 rounded transition-colors"
            title="Xóa section"
          >
            <Trash2 className="w-4 h-4 text-red-600" />
          </button>
        </div>
      </div>

      {/* Section Preview Area */}
      {section.visible && (
        <div className="border-t border-gray-200 p-4 bg-gray-50">
          <div className="text-sm text-gray-600">
            <SectionPreviewMockup type={section.type} />
          </div>
        </div>
      )}
    </div>
  );
}

// Mock preview cho mỗi loại section
function SectionPreviewMockup({ type }: { type: string }) {
  switch (type) {
    case "header":
      return (
        <div className="text-center">
          <div className="text-lg font-bold text-gray-900">Nguyễn Văn A</div>
          <div className="text-sm text-gray-600 mt-1">Senior Software Engineer</div>
          <div className="text-xs text-gray-500 mt-2 flex justify-center gap-3">
            <span>📧 email@example.com</span>
            <span>📱 0123-456-789</span>
            <span>📍 Hà Nội, Việt Nam</span>
          </div>
        </div>
      );
    
    case "summary":
      return (
        <div>
          <div className="font-semibold text-gray-900 mb-2">Professional Summary</div>
          <div className="text-gray-600 text-sm">
            Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt...
          </div>
        </div>
      );
    
    case "experience":
      return (
        <div>
          <div className="font-semibold text-gray-900 mb-2">Work Experience</div>
          <div className="space-y-2">
            <div className="border-l-2 border-blue-500 pl-3">
              <div className="font-medium text-gray-900">Senior Developer</div>
              <div className="text-xs text-gray-600">Company Name • 2020 - Present</div>
            </div>
          </div>
        </div>
      );
    
    case "skills":
      return (
        <div>
          <div className="font-semibold text-gray-900 mb-2">Skills</div>
          <div className="flex flex-wrap gap-2">
            <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded">React</span>
            <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded">TypeScript</span>
            <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded">Node.js</span>
          </div>
        </div>
      );
    
    default:
      return (
        <div className="text-gray-500 text-sm italic">
          Preview cho section {type}
        </div>
      );
  }
}
