"use client";

import { useState } from "react";
import { DndContext, DragEndEvent, closestCenter } from "@dnd-kit/core";
import { arrayMove } from "@dnd-kit/sortable";
import ComponentsSidebar from "@/components/template-editor/components-sidebar";
import StyleCustomizationPanel from "@/components/template-editor/style-customization-panel";
import LivePreview from "@/components/template-editor/live-preview";
import SaveTemplateModal from "@/components/template-editor/save-template-modal";
import SectionEditModal from "@/components/template-editor/section-edit-modal";
import SectionsList from "@/components/template-editor/sections-list";
import { TemplateSection, TemplateConfig } from "@/types/template-builder";
import { Template } from "@/types/template";
import apiClient from "@/lib/apiClient";
import { Save, Undo, Redo } from "lucide-react";
import { toast } from "sonner";
import { useEffect } from "react";
import { useSearchParams } from "next/navigation";

/**
 * Template Builder Page
 * Admin có thể drag & drop sections, customize style, và xem live preview
 */
export default function TemplateBuilderPage() {
  const searchParams = useSearchParams();
  const editTemplateId = searchParams.get('edit');
  
  // Client-side mounting flag to avoid hydration mismatch
  const [mounted, setMounted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [templateId] = useState<number | null>(editTemplateId ? parseInt(editTemplateId) : null);
  const [templateMetadata, setTemplateMetadata] = useState({
    name: "",
    description: "",
    category: "IT",
    style: "modern",
    isPremium: false
  });
  
  // Canvas sections
  const [sections, setSections] = useState<TemplateSection[]>([]);
  
  // Template configuration
  const [config, setConfig] = useState<TemplateConfig>({
    layout: {
      type: "single-column",
      maxWidth: "800px",
      sections: []
    },
    colors: {
      primary: "#2563eb",
      secondary: "#1e40af",
      accent: "#3b82f6",
      text: "#1f2937",
      textLight: "#6b7280",
      background: "#ffffff",
      border: "#e5e7eb"
    },
    typography: {
      headingFont: "Inter",
      bodyFont: "Inter",
      headingSize: "24px",
      bodySize: "14px",
      lineHeight: "1.6",
      letterSpacing: "0px"
    },
    spacing: {
      sectionGap: "24px",
      padding: "48px",
      margin: "16px"
    }
  });

  // UI states
  const [showStylePanel, setShowStylePanel] = useState(false);
  const [saveModalOpen, setSaveModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editingSection, setEditingSection] = useState<TemplateSection | null>(null);
  const [history, setHistory] = useState<TemplateSection[][]>([[]]);
  const [historyIndex, setHistoryIndex] = useState(0);

  // Set mounted flag after hydration to avoid DndContext ID mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  // Load template data when editing
  useEffect(() => {
    if (!editTemplateId || !mounted) return;

    const loadTemplate = async () => {
      try {
        setLoading(true);
        const response = await apiClient.get(`/templates/${editTemplateId}`);
        const templateResponse = response as { result?: Template } | Template;
        const templateData: Template | undefined = 'result' in templateResponse ? templateResponse.result : templateResponse as Template;

        if (!templateData) {
          toast.error("Không tìm thấy template");
          return;
        }

        // Load config from backend templateConfig (has different structure)
        if (templateData.templateConfig) {
          const tc = templateData.templateConfig as unknown as Record<string, unknown>;
          const layout = tc.layout as Record<string, unknown> | undefined;
          const colors = tc.colors as Record<string, unknown> | undefined;
          const fonts = tc.fonts as Record<string, unknown> | undefined;
          const fontsSize = fonts?.size as Record<string, unknown> | undefined;
          
          setConfig({
            layout: {
              type: (layout?.type as "single-column" | "two-column" | "three-column") || "single-column",
              maxWidth: "800px",
              sections: []
            },
            colors: {
              primary: (colors?.primary as string) || "#2563eb",
              secondary: (colors?.secondary as string) || "#1e40af",
              accent: (colors?.accent as string) || "#3b82f6",
              text: (colors?.text as string) || "#1f2937",
              textLight: (colors?.textLight as string) || "#6b7280",
              background: (colors?.background as string) || "#ffffff",
              border: (colors?.border as string) || "#e5e7eb"
            },
            typography: {
              headingFont: (fonts?.title as string) || "Inter",
              bodyFont: (fonts?.body as string) || "Inter",
              headingSize: (fontsSize?.title as string) || "24px",
              bodySize: (fontsSize?.normal as string) || "14px",
              lineHeight: "1.6",
              letterSpacing: "0px"
            },
            spacing: {
              sectionGap: (layout?.gutter as string) || "24px",
              padding: "48px",
              margin: "16px"
            }
          });

          // Load sections from backend templateConfig.sections
          if (tc.sections && Array.isArray(tc.sections)) {
            const loadedSections: TemplateSection[] = (tc.sections as Array<Record<string, unknown>>).map((s, index: number) => ({
              id: `${s.id}-${Date.now()}-${index}`,
              type: s.id as TemplateSection["type"],
              order: (s.order as number) || index,
              visible: true,
              config: { sampleData: (s.content as Record<string, unknown>) || {} }
            }));
            setSections(loadedSections);
            setHistory([loadedSections]);
          }
        }

        // Save template metadata
        setTemplateMetadata({
          name: templateData.name,
          description: templateData.description,
          category: templateData.category,
          style: templateData.style,
          isPremium: templateData.isPremium
        });

        toast.success(`Đã tải template: ${templateData.name}`);
      } catch (error) {
        console.error("Error loading template:", error);
        toast.error("Không thể tải template");
      } finally {
        setLoading(false);
      }
    };

    loadTemplate();
  }, [editTemplateId, mounted]);

  // Handle drag end from sidebar to canvas
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    
    if (!over) return;

    // If dragging from sidebar to canvas
    if (active.id.toString().startsWith("sidebar-")) {
      const componentType = active.id.toString().replace("sidebar-", "");
      const newSection: TemplateSection = {
        id: `${componentType}-${Date.now()}`,
        type: componentType as TemplateSection["type"],
        order: sections.length,
        visible: true,
        config: getDefaultSectionConfig(componentType)
      };
      
      const newSections = [...sections, newSection];
      setSections(newSections);
      addToHistory(newSections);
      toast.success(`Đã thêm section: ${getSectionLabel(componentType)}`);
      return;
    }

    // If reordering within canvas
    if (over.id === "canvas-droppable" || sections.find(s => s.id === over.id)) {
      const oldIndex = sections.findIndex(s => s.id === active.id);
      const newIndex = sections.findIndex(s => s.id === over.id);
      
      if (oldIndex !== -1 && newIndex !== -1 && oldIndex !== newIndex) {
        const newSections = arrayMove(sections, oldIndex, newIndex);
        setSections(newSections);
        addToHistory(newSections);
      }
    }
  };

  const handleRemoveSection = (sectionId: string) => {
    const newSections = sections.filter(s => s.id !== sectionId);
    setSections(newSections);
    addToHistory(newSections);
    toast.success("Đã xóa section");
  };

  const handleUpdateSection = (sectionId: string, updates: Partial<TemplateSection>) => {
    const newSections = sections.map(s => 
      s.id === sectionId ? { ...s, ...updates } : s
    );
    setSections(newSections);
    addToHistory(newSections);
  };

  const addToHistory = (newSections: TemplateSection[]) => {
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(newSections);
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
  };

  const handleUndo = () => {
    if (historyIndex > 0) {
      setHistoryIndex(historyIndex - 1);
      setSections(history[historyIndex - 1]);
      toast.success("Đã hoàn tác");
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      setHistoryIndex(historyIndex + 1);
      setSections(history[historyIndex + 1]);
      toast.success("Đã làm lại");
    }
  };

  const handleSave = () => {
    if (sections.length === 0) {
      toast.error("Vui lòng thêm ít nhất 1 section trước khi lưu");
      return;
    }
    setSaveModalOpen(true);
  };

  const handleEditSection = (sectionId: string, newConfig: Record<string, unknown>) => {
    handleUpdateSection(sectionId, { config: newConfig });
    toast.success("Đã cập nhật section");
  };

  // Listen for edit events from canvas
  useEffect(() => {
    const handleEditEvent = (e: Event) => {
      const customEvent = e as CustomEvent;
      const section = customEvent.detail as TemplateSection;
      setEditingSection(section);
      setEditModalOpen(true);
    };

    window.addEventListener('editSection', handleEditEvent);
    return () => window.removeEventListener('editSection', handleEditEvent);
  }, []);

  return (
    <>
      {!mounted || loading ? (
        // Show loading state during hydration to avoid mismatch
        <div className="h-screen flex items-center justify-center bg-gray-50">
          <div className="text-center">
            <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-gray-600">{loading ? "Đang tải template..." : "Đang tải..."}</p>
          </div>
        </div>
      ) : (
        <DndContext onDragEnd={handleDragEnd} collisionDetection={closestCenter}>
          <div className="h-screen flex bg-gray-50">
        {/* Left Sidebar - Components & Customization */}
        <div className="w-80 bg-white border-r border-gray-200 flex flex-col overflow-hidden">
          {/* Sidebar Header */}
          <div className="border-b border-gray-200 p-4">
            <h1 className="text-lg font-bold text-gray-900">Template Builder</h1>
            <p className="text-xs text-gray-600 mt-1">
              Tùy chỉnh CV template
            </p>
          </div>

          {/* Tabs */}
          <div className="flex border-b border-gray-200">
            <button
              onClick={() => setShowStylePanel(false)}
              className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
                !showStylePanel
                  ? 'bg-blue-50 text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              + Thêm mục
            </button>
            <button
              onClick={() => setShowStylePanel(true)}
              className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
                showStylePanel
                  ? 'bg-blue-50 text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              Thiết kế & Font
            </button>
          </div>

          {/* Tab Content */}
          <div className="flex-1 overflow-y-auto">
            {!showStylePanel ? (
              <div>
                <ComponentsSidebar />
                {sections.length > 0 && (
                  <div className="border-t border-gray-200 mt-4 pt-4">
                    <div className="px-4 mb-3">
                      <h3 className="text-sm font-bold text-gray-900">📋 Đổi mẫu CV</h3>
                      <p className="text-xs text-gray-600 mt-1">
                        {sections.length} mục đã thêm
                      </p>
                    </div>
                    <SectionsList
                      sections={sections}
                      onRemove={handleRemoveSection}
                      onUpdate={handleUpdateSection}
                      onEdit={(section) => {
                        setEditingSection(section);
                        setEditModalOpen(true);
                      }}
                    />
                  </div>
                )}
              </div>
            ) : (
              <StyleCustomizationPanel config={config} onChange={setConfig} />
            )}
          </div>

          {/* Sidebar Footer */}
          <div className="border-t border-gray-200 p-4 space-y-2">
            <div className="flex items-center gap-2">
              <button
                onClick={handleUndo}
                disabled={historyIndex === 0}
                className="flex-1 p-2 rounded-lg border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                title="Hoàn tác"
              >
                <Undo className="w-4 h-4 mx-auto" />
              </button>
              <button
                onClick={handleRedo}
                disabled={historyIndex === history.length - 1}
                className="flex-1 p-2 rounded-lg border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                title="Làm lại"
              >
                <Redo className="w-4 h-4 mx-auto" />
              </button>
            </div>
            <button
              onClick={handleSave}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
            >
              <Save className="w-4 h-4" />
              Lưu Template
            </button>
          </div>
        </div>

        {/* Main Preview Area */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Top Bar */}
          <div className="bg-green-50 border-b border-green-200 px-6 py-3">
            <p className="text-sm text-green-800 text-center">
              ✅ <strong>Gợi ý:</strong> Bôi đen văn bản để chỉnh sửa có chi tiết và định dạng!
            </p>
          </div>

          {/* CV Preview */}
          <div className="flex-1 overflow-auto bg-gray-100 p-8">
            <LivePreview sections={sections} config={config} />
          </div>
        </div>
      </div>

      {/* Save Template Modal */}
      <SaveTemplateModal
        isOpen={saveModalOpen}
        onClose={() => setSaveModalOpen(false)}
        sections={sections}
        config={config}
        templateId={templateId}
        templateName={templateMetadata.name}
        templateDescription={templateMetadata.description}
        templateCategory={templateMetadata.category}
        templateStyle={templateMetadata.style}
        templateIsPremium={templateMetadata.isPremium}
        onSuccess={() => {
          setSaveModalOpen(false);
          toast.success("Template đã được lưu thành công!");
        }}
      />

      {/* Section Edit Modal */}
      <SectionEditModal
        isOpen={editModalOpen}
        section={editingSection}
        onClose={() => {
          setEditModalOpen(false);
          setEditingSection(null);
        }}
        onSave={handleEditSection}
      />
        </DndContext>
      )}
    </>
  );
}

// Helper functions
function getDefaultSectionConfig(type: string): Record<string, unknown> {
  switch (type) {
    case "header":
      return { 
        alignment: "center", 
        showPhoto: true,
        sampleData: {
          name: "Quách Hữu Vinh",
          title: "Senior Full-Stack Developer",
          email: "vhuu3208@gmail.com",
          phone: "0123 456 789",
          location: "Hà Nội, Việt Nam"
        }
      };
    case "summary":
      return { 
        maxLines: 5,
        sampleData: {
          summary: "Mục tiêu nghề nghiệp của bạn, bao gồm mục tiêu ngắn hạn và dài hạn. Tóm tắt kinh nghiệm, kỹ năng chuyên môn và định hướng phát triển sự nghiệp."
        }
      };
    case "experience":
      return { showCompanyLogo: false, layout: "vertical" };
    case "education":
      return { showLogo: false, layout: "vertical" };
    case "skills":
      return { layout: "grid", columns: 3, showLevel: true };
    case "projects":
      return { showThumbnail: false };
    default:
      return {};
  }
}

function getSectionLabel(type: string): string {
  const labels: Record<string, string> = {
    header: "Header",
    summary: "Summary",
    experience: "Experience",
    education: "Education",
    skills: "Skills",
    projects: "Projects",
    awards: "Awards",
    languages: "Languages",
    certifications: "Certifications"
  };
  return labels[type] || type;
}
