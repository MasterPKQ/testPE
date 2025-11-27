"use client";

import { useDraggable } from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { AvailableComponent } from "@/types/template-builder";

const AVAILABLE_COMPONENTS: AvailableComponent[] = [
  {
    id: "header",
    type: "header",
    name: "Header",
    icon: "📋",
    description: "Tên, title, thông tin liên hệ",
    fields: ["name", "title", "email", "phone", "location"]
  },
  {
    id: "summary",
    type: "summary",
    name: "Professional Summary",
    icon: "📝",
    description: "Tóm tắt kinh nghiệm chuyên môn",
    fields: ["content"]
  },
  {
    id: "experience",
    type: "experience",
    name: "Work Experience",
    icon: "💼",
    description: "Kinh nghiệm làm việc",
    fields: ["title", "company", "duration", "location", "description"]
  },
  {
    id: "education",
    type: "education",
    name: "Education",
    icon: "🎓",
    description: "Học vấn",
    fields: ["qualification", "institution", "duration", "location"]
  },
  {
    id: "skills",
    type: "skills",
    name: "Skills",
    icon: "⚡",
    description: "Kỹ năng chuyên môn",
    fields: ["name", "type", "proficiencyLevel"]
  },
  {
    id: "projects",
    type: "projects",
    name: "Projects",
    icon: "🚀",
    description: "Dự án đã thực hiện",
    fields: ["title", "duration", "description", "skills"]
  },
  {
    id: "awards",
    type: "awards",
    name: "Awards & Achievements",
    icon: "🏆",
    description: "Giải thưởng và thành tích",
    fields: ["title", "date", "affilatedTo"]
  },
  {
    id: "languages",
    type: "languages",
    name: "Languages",
    icon: "🌐",
    description: "Ngôn ngữ",
    fields: ["language", "proficiency"]
  },
  {
    id: "certifications",
    type: "certifications",
    name: "Certifications",
    icon: "📜",
    description: "Chứng chỉ chuyên môn",
    fields: ["title", "issuer", "date", "credentialId"]
  }
];

export default function ComponentsSidebar() {
  return (
    <div className="overflow-y-auto">
      <div className="p-4 space-y-2">
        {AVAILABLE_COMPONENTS.map((component) => (
          <DraggableComponent key={component.id} component={component} />
        ))}
      </div>

      <div className="p-4 border-t border-gray-200 bg-gray-50">
        <div className="text-xs text-gray-600">
          <p className="font-semibold mb-2">💡 Hướng dẫn:</p>
          <ul className="space-y-1 list-disc list-inside">
            <li>Drag section vào canvas</li>
            <li>Sắp xếp thứ tự bằng drag & drop</li>
            <li>Click vào section để chỉnh sửa</li>
            <li>Xem live preview bên phải</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

function DraggableComponent({ component }: { component: AvailableComponent }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `sidebar-${component.type}`,
    data: component
  });

  const style = {
    transform: CSS.Translate.toString(transform),
    opacity: isDragging ? 0.5 : 1
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`
        group relative px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg
        cursor-grab active:cursor-grabbing
        hover:bg-blue-50 hover:border-blue-300
        transition-all duration-200
        ${isDragging ? 'shadow-lg scale-105 bg-blue-100' : ''}
      `}
    >
      <div className="flex items-center gap-2">
        <span className="text-xl">{component.icon}</span>
        <span className="text-sm font-medium text-gray-900">
          {component.name}
        </span>
      </div>

      {isDragging && (
        <div className="absolute inset-0 bg-blue-500 bg-opacity-10 rounded-lg border-2 border-blue-500 border-dashed" />
      )}
    </div>
  );
}
