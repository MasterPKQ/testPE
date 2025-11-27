"use client"

import { useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card } from "@/components/ui/card"
import {
  ArrowDown,
  ArrowUp,
  Eye,
  FileDown,
  Loader2,
  Palette,
  Save,
  GripVertical,
  Plus,
  Trash2,
  Layout,
  FileText,
  Lightbulb,
  Library,
  X,
} from "lucide-react"
import { toast } from "sonner"
import Image from "next/image"
import type {
  Template,
  TemplateSection,
  CVSection,
  ProfileContent,
  ContactContent,
  SkillItem,
  ExperienceItem,
  EducationItem,
  CVSectionReorderRequest,
} from "@/types/template-config"
import apiClient from "@/lib/apiClient"

const FONT_OPTIONS = [
  "Roboto",
  "Inter",
  "Poppins",
  "Open Sans",
  "Lato",
  "Montserrat",
  "Playfair Display",
  "Merriweather",
  "Arial",
  "Times New Roman",
]

const PRESET_COLORS = [
  "#000000",
  "#444444", 
  "#1e3a8a",
  "#7f1d1d",
]

interface CVEditorV2Props {
  template: Template
  cvId?: number
  onSave?: (cvId: number) => void
}

type EditableContent = ProfileContent | ContactContent | SkillItem[] | ExperienceItem[] | EducationItem[]

type SidebarTab = "design" | "sections" | "layout" | "templates" | "suggestions" | "library"

// Helper function to ensure color is in hex format
const ensureHexColor = (color: string): string => {
  // If already hex, return as is
  if (color.startsWith('#') && (color.length === 7 || color.length === 4)) {
    return color
  }
  
  // List of common named colors as fallback
  const namedColors: Record<string, string> = {
    'black': '#000000',
    'white': '#ffffff',
    'red': '#ff0000',
    'blue': '#0000ff',
    'green': '#008000',
  }
  
  if (namedColors[color.toLowerCase()]) {
    return namedColors[color.toLowerCase()]
  }
  
  // Default fallback
  return '#000000'
}

export default function CVEditorV2({ template, cvId, onSave }: CVEditorV2Props) {
  const previewRef = useRef<HTMLDivElement>(null)
  
  // State
  const [cvName] = useState(`CV chưa đặt tên`)
  const [sections, setSections] = useState<CVSection[]>([])
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [exporting, setExporting] = useState(false)
  const [showPreview, setShowPreview] = useState(false)
  const [activeTab, setActiveTab] = useState<SidebarTab>("design")
  const [avatarUrl, setAvatarUrl] = useState(template.avatarUrl || "")
  
  // Customization state
  const [primaryColor, setPrimaryColor] = useState(() => {
    const color = template.templateConfig.colors.primary
    // Ensure we only use hex colors
    return ensureHexColor(color)
  })
  const [fontSize, setFontSize] = useState(1.0)
  const [fontFamily, setFontFamily] = useState(template.templateConfig.fonts.body)
  const [spacing, setSpacing] = useState(1.0)

  // Load CV sections from backend
  useEffect(() => {
    if (cvId) {
      loadCVSections()
    } else {
      // Initialize with template sections
      initializeFromTemplate()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cvId])

  const initializeFromTemplate = () => {
    const initialSections: CVSection[] = template.templateConfig.sections.map((section: TemplateSection) => ({
      sectionId: section.id,
      label: section.label,
      position: section.position,
      order: section.order,
      content: section.content,
    }))
    setSections(initialSections)
  }

  const loadCVSections = async () => {
    if (!cvId) return
    
    setLoading(true)
    try {
      const response = await apiClient.get<{ result: CVSection[] }>(`/cvs/sections/${cvId}`)
      setSections(response.result || [])
    } catch (error) {
      console.error("Failed to load CV sections:", error)
      toast.error("Không thể tải sections")
      initializeFromTemplate()
    } finally {
      setLoading(false)
    }
  }

  // Section reordering
  const moveSection = async (index: number, direction: "up" | "down") => {
    const newSections = [...sections]
    const targetIndex = direction === "up" ? index - 1 : index + 1
    
    if (targetIndex < 0 || targetIndex >= newSections.length) return
    
    ;[newSections[index], newSections[targetIndex]] = [newSections[targetIndex], newSections[index]]
    
    // Update order numbers
    newSections.forEach((section, idx) => {
      section.order = idx + 1
    })
    
    setSections(newSections)
    
    // Sync with backend if CV exists
    if (cvId) {
      try {
        const reorderData: CVSectionReorderRequest[] = newSections.map((s) => ({
          sectionId: s.sectionId,
          order: s.order,
        }))
        await apiClient.put(`/cvs/sections/reorder/${cvId}`, reorderData)
        toast.success("Đã cập nhật thứ tự section")
      } catch (error) {
        console.error("Failed to reorder sections:", error)
        toast.error("Không thể cập nhật thứ tự")
      }
    }
  }

  // Update section content
  const updateSection = async (index: number, newContent: EditableContent) => {
    const newSections = [...sections]
    newSections[index].content = newContent
    setSections(newSections)
    
    // Sync with backend if CV exists and section has ID
    if (cvId && newSections[index].id) {
      try {
        await apiClient.put(`/cvs/sections/${newSections[index].id}`, newSections[index])
      } catch (error) {
        console.error("Failed to update section:", error)
      }
    }
  }

  // Unused: Add new section function (kept for potential future use)
  /*
  const addSection = async (sectionId: string) => {
    const newSection: CVSection = {
      sectionId,
      label: sectionId.charAt(0).toUpperCase() + sectionId.slice(1),
      position: "right",
      order: sections.length + 1,
      content: {},
    }
    
    setSections([...sections, newSection])
    
    if (cvId) {
      try {
        const response = await apiClient.post<{ result: CVSection }>(`/cvs/sections/${cvId}`, newSection)
        // Update with backend ID
        setSections((prev) => prev.map((s, idx) => 
          idx === prev.length - 1 ? { ...s, id: response.result.id } : s
        ))
        toast.success("Đã thêm section mới")
      } catch (error) {
        console.error("Failed to add section:", error)
        toast.error("Không thể thêm section")
      }
    }
  }
  */

  // Delete section
  const deleteSection = async (index: number) => {
    const section = sections[index]
    
    if (cvId && section.id) {
      try {
        await apiClient.delete(`/cvs/sections/${section.id}`)
        toast.success("Đã xóa section")
      } catch (error) {
        console.error("Failed to delete section:", error)
        toast.error("Không thể xóa section")
        return
      }
    }
    
    setSections(sections.filter((_, idx) => idx !== index))
  }

  // Save CV
  const handleSave = async () => {
    if (!cvName.trim()) {
      toast.error("Vui lòng nhập tên CV")
      return
    }
    
    setSaving(true)
    try {
      const cvData = {
        templateId: template.id,
        name: cvName,
        sections,
        avatarUrl,
        customColors: {
          primary: primaryColor,
        },
        customFonts: {
          body: fontFamily,
          size: fontSize,
          spacing: spacing,
        },
      }
      
      let savedCvId = cvId
      
      if (cvId) {
        await apiClient.post(`/cvs/${cvId}`, cvData)
      } else {
        const response = await apiClient.post<{ result: { id: number } }>("/cvs", cvData)
        savedCvId = response.result.id
      }
      
      toast.success("Đã lưu CV thành công")
      if (onSave && savedCvId) {
        onSave(savedCvId)
      }
    } catch (error) {
      console.error("Failed to save CV:", error)
      toast.error("Không thể lưu CV")
    } finally {
      setSaving(false)
    }
  }

  // Export to PDF
  const handleExportPDF = async () => {
    setExporting(true)
    try {
      const html2pdf = (await import("html2pdf.js")).default
      
      // Convert any color to hex using canvas
      const colorToHex = (color: string): string => {
        // If already hex, return as is
        if (color.startsWith('#') && (color.length === 7 || color.length === 4)) {
          return color
        }
        
        // Use canvas to convert color
        const canvas = document.createElement('canvas')
        canvas.width = canvas.height = 1
        const ctx = canvas.getContext('2d')
        if (!ctx) return '#000000'
        
        ctx.fillStyle = color
        ctx.fillRect(0, 0, 1, 1)
        const imageData = ctx.getImageData(0, 0, 1, 1).data
        
        const r = imageData[0].toString(16).padStart(2, '0')
        const g = imageData[1].toString(16).padStart(2, '0')
        const b = imageData[2].toString(16).padStart(2, '0')
        
        return `#${r}${g}${b}`
      }
      
      const hexPrimaryColor = colorToHex(primaryColor)
      
      // Create PDF-safe HTML without Tailwind
      const createPDFContent = () => {
        const leftSections = sections.filter(s => s.position === "left").sort((a, b) => a.order - b.order)
        const rightSections = sections.filter(s => s.position === "right").sort((a, b) => a.order - b.order)
        
        const renderSection = (section: CVSection): string => {
          const content = section.content
          
          switch (section.sectionId) {
            case "profile": {
              const profile = content as ProfileContent
              return `
                <div style="margin-bottom: 16px;">
                  <h2 style="font-size: 28px; font-weight: bold; margin-bottom: 8px; color: inherit;">${profile.fullName || ""}</h2>
                  <p style="font-size: 16px; font-style: italic; margin-bottom: 8px; color: inherit;">${profile.jobTitle || ""}</p>
                  <p style="font-size: 14px; line-height: 1.6; color: inherit;">${profile.summary || ""}</p>
                </div>
              `
            }
            case "contact": {
              const contact = content as ContactContent
              return `
                <div style="margin-bottom: 8px; font-size: 13px; color: inherit;">
                  ${contact.email ? `<div style="margin-bottom: 4px; color: inherit;">Email: ${contact.email}</div>` : ''}
                  ${contact.phone ? `<div style="margin-bottom: 4px; color: inherit;">Phone: ${contact.phone}</div>` : ''}
                  ${contact.address ? `<div style="margin-bottom: 4px; color: inherit;">Address: ${contact.address}</div>` : ''}
                  ${contact.website ? `<div style="margin-bottom: 4px; color: inherit;">Website: ${contact.website}</div>` : ''}
                </div>
              `
            }
            case "skills": {
              const skills = content as SkillItem[]
              return skills.map(skill => `
                <div style="margin-bottom: 12px;">
                  <h4 style="font-weight: 600; margin-bottom: 4px; color: inherit;">${skill.name}</h4>
                  ${skill.description ? `<p style="font-size: 12px; color: rgba(255,255,255,0.8);">${skill.description}</p>` : ''}
                </div>
              `).join('')
            }
            case "experience": {
              const experiences = content as ExperienceItem[]
              return experiences.map(exp => `
                <div style="margin-bottom: 16px; border-left: 4px solid ${hexPrimaryColor}; padding-left: 12px;">
                  <div style="display: flex; justify-content: space-between;">
                    <h4 style="font-weight: bold; color: #000000;">${exp.role}</h4>
                    <span style="font-size: 12px; color: #666666;">${exp.period}</span>
                  </div>
                  <p style="font-style: italic; font-size: 13px; color: #555555; margin: 4px 0;">${exp.company}</p>
                  <ul style="margin-top: 8px; padding-left: 20px; font-size: 13px; color: #000000;">
                    ${exp.details.map((d: string) => `<li style="margin-bottom: 4px; color: #000000;">${d}</li>`).join('')}
                  </ul>
                </div>
              `).join('')
            }
            case "education": {
              const education = content as EducationItem[]
              return education.map(edu => `
                <div style="margin-bottom: 12px;">
                  <div style="display: flex; justify-content: space-between;">
                    <h4 style="font-weight: bold; color: #000000;">${edu.degree}</h4>
                    <span style="font-size: 12px; color: #666666;">${edu.period}</span>
                  </div>
                  <p style="font-size: 13px; color: #555555;">${edu.school}</p>
                </div>
              `).join('')
            }
            default:
              return ''
          }
        }
        
        return `
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="UTF-8">
            <style>
              * { margin: 0; padding: 0; box-sizing: border-box; }
              body { margin: 0; padding: 0; }
            </style>
          </head>
          <body>
            <div style="width: 210mm; min-height: 297mm; font-family: ${fontFamily}; font-size: ${14 * fontSize}px; line-height: ${spacing}; color: #333333; background: #ffffff;">
              <div style="display: grid; grid-template-columns: 30% 70%;">
                <div style="padding: 32px; background-color: ${hexPrimaryColor}; color: #ffffff;">
                  ${avatarUrl ? `
                    <div style="margin-bottom: 24px; text-align: center;">
                      <img src="${avatarUrl}" alt="Avatar" style="width: 120px; height: 120px; border-radius: 50%; object-fit: cover; border: 4px solid rgba(255,255,255,0.4);" />
                    </div>
                  ` : ''}
                  ${leftSections.map(section => `
                    <div style="margin-bottom: 24px;">
                      <h3 style="margin-bottom: 12px; font-size: 13px; font-weight: bold; text-transform: uppercase; letter-spacing: 1px; color: #ffffff;">${section.label}</h3>
                      ${renderSection(section)}
                    </div>
                  `).join('')}
                </div>
                <div style="padding: 32px; background: #ffffff;">
                  ${rightSections.map(section => `
                    <div style="margin-bottom: 24px;">
                      <h3 style="margin-bottom: 12px; padding-bottom: 4px; font-size: 18px; font-weight: bold; text-transform: uppercase; color: ${hexPrimaryColor}; border-bottom: 2px solid ${hexPrimaryColor};">${section.label}</h3>
                      ${renderSection(section)}
                    </div>
                  `).join('')}
                </div>
              </div>
            </div>
          </body>
          </html>
        `
      }
      
      // Create iframe to isolate from main page CSS
      const iframe = document.createElement('iframe')
      iframe.style.position = 'absolute'
      iframe.style.left = '-9999px'
      iframe.style.top = '0'
      iframe.style.width = '210mm'
      iframe.style.height = '297mm'
      document.body.appendChild(iframe)
      
      const iframeDoc = iframe.contentDocument || iframe.contentWindow?.document
      if (!iframeDoc) throw new Error('Cannot access iframe document')
      
      iframeDoc.open()
      iframeDoc.write(createPDFContent())
      iframeDoc.close()
      
      // Wait for images to load
      await new Promise(resolve => setTimeout(resolve, 500))
      
      const options = {
        margin: 0,
        filename: `${cvName || "cv"}.pdf`,
        image: { type: "jpeg" as const, quality: 0.98 },
        html2canvas: { 
          scale: 2, 
          useCORS: true,
          logging: false,
          backgroundColor: '#ffffff'
        },
        jsPDF: { 
          unit: "mm" as const, 
          format: "a4" as const, 
          orientation: "portrait" as const 
        },
      }
      
      await html2pdf().set(options).from(iframeDoc.body).save()
      document.body.removeChild(iframe)
      
      toast.success("Đã xuất PDF thành công")
    } catch (error) {
      console.error("Failed to export PDF:", error)
      toast.error("Không thể xuất PDF")
    } finally {
      setExporting(false)
    }
  }

  // Render editable field
  const renderEditableField = (
    value: string,
    onChange: (val: string) => void,
    placeholder = "Nhập nội dung",
    className = "",
    multiline = false
  ) => {
    if (multiline) {
      return (
        <textarea
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={`w-full resize-none border-0 bg-transparent p-1 outline-none focus:ring-1 focus:ring-blue-300 ${className}`}
          rows={3}
        />
      )
    }
    
    return (
      <input
        type="text"
        value={value || ""}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`w-full border-0 bg-transparent p-1 outline-none focus:ring-1 focus:ring-blue-300 ${className}`}
      />
    )
  }

  // Render section based on type
  const renderSectionEditor = (section: CVSection, index: number) => {
    const content = section.content

    switch (section.sectionId) {
      case "profile": {
        const profile = content as ProfileContent
        return (
          <div className="space-y-3">
            <div>
              <label className="text-xs font-medium text-slate-600">URL Ảnh đại diện</label>
              {renderEditableField(
                avatarUrl,
                (val) => setAvatarUrl(val),
                "URL ảnh đại diện"
              )}
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600">Họ và tên</label>
              {renderEditableField(
                profile.fullName || "",
                (val) => updateSection(index, { ...profile, fullName: val }),
                "Nhập họ và tên"
              )}
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600">Chức danh</label>
              {renderEditableField(
                profile.jobTitle || "",
                (val) => updateSection(index, { ...profile, jobTitle: val }),
                "Nhập chức danh"
              )}
            </div>
            <div>
              <label className="text-xs font-medium text-slate-600">Giới thiệu</label>
              {renderEditableField(
                profile.summary || "",
                (val) => updateSection(index, { ...profile, summary: val }),
                "Nhập giới thiệu bản thân",
                "",
                true
              )}
            </div>
          </div>
        )
      }

      case "contact": {
        const contact = content as ContactContent
        return (
          <div className="space-y-3">
            {["email", "phone", "address", "website", "linkedin"].map((field) => (
              <div key={field}>
                <label className="text-xs font-medium text-slate-600 capitalize">{field}</label>
                {renderEditableField(
                  (contact[field as keyof ContactContent] as string) || "",
                  (val) => updateSection(index, { ...contact, [field]: val }),
                  `Nhập ${field}`
                )}
              </div>
            ))}
          </div>
        )
      }

      case "skills": {
        const skills = (content as SkillItem[]) || []
        return (
          <div className="space-y-3">
            {skills.map((skill, idx) => (
              <div key={idx} className="space-y-2">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={skill.name}
                    onChange={(e) => {
                      const newSkills = [...skills]
                      newSkills[idx].name = e.target.value
                      updateSection(index, newSkills)
                    }}
                    placeholder="Tên kỹ năng"
                    className="flex-1 rounded border px-2 py-1 text-sm font-medium"
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => {
                      const newSkills = skills.filter((_, i) => i !== idx)
                      updateSection(index, newSkills.length > 0 ? newSkills : [{ name: "", description: "" }])
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
                <input
                  type="text"
                  value={skill.description || ""}
                  onChange={(e) => {
                    const newSkills = [...skills]
                    newSkills[idx].description = e.target.value
                    updateSection(index, newSkills)
                  }}
                  placeholder="Mô tả kỹ năng (tùy chọn)"
                  className="w-full rounded border px-2 py-1 text-sm text-slate-600"
                />
              </div>
            ))}
            <Button
              variant="outline"
              size="sm"
              onClick={() => updateSection(index, [...skills, { name: "", description: "" }])}
            >
              <Plus className="mr-2 h-4 w-4" /> Thêm kỹ năng
            </Button>
          </div>
        )
      }

      case "experience": {
        const experiences = (content as ExperienceItem[]) || []
        return (
          <div className="space-y-4">
            {experiences.map((exp, idx) => (
              <Card key={idx} className="p-3">
                <div className="mb-2 flex justify-between">
                  <h4 className="text-sm font-medium">Kinh nghiệm {idx + 1}</h4>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6"
                    onClick={() => {
                      const newExps = experiences.filter((_, i) => i !== idx)
                      updateSection(index, newExps.length > 0 ? newExps : [{ company: "", role: "", period: "", details: [""] }])
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
                <div className="space-y-2">
                  <input
                    type="text"
                    value={exp.company}
                    onChange={(e) => {
                      const newExps = [...experiences]
                      newExps[idx].company = e.target.value
                      updateSection(index, newExps)
                    }}
                    placeholder="Tên công ty"
                    className="w-full rounded border px-2 py-1 text-sm"
                  />
                  <input
                    type="text"
                    value={exp.role}
                    onChange={(e) => {
                      const newExps = [...experiences]
                      newExps[idx].role = e.target.value
                      updateSection(index, newExps)
                    }}
                    placeholder="Vị trí"
                    className="w-full rounded border px-2 py-1 text-sm"
                  />
                  <input
                    type="text"
                    value={exp.period}
                    onChange={(e) => {
                      const newExps = [...experiences]
                      newExps[idx].period = e.target.value
                      updateSection(index, newExps)
                    }}
                    placeholder="Thời gian (VD: 2020 - 2023)"
                    className="w-full rounded border px-2 py-1 text-sm"
                  />
                  <div className="space-y-1">
                    <label className="text-xs text-slate-600">Mô tả công việc</label>
                    {exp.details.map((detail: string, detailIdx: number) => (
                      <div key={detailIdx} className="flex gap-2">
                        <textarea
                          value={detail}
                          onChange={(e) => {
                            const newExps = [...experiences]
                            newExps[idx].details[detailIdx] = e.target.value
                            updateSection(index, newExps)
                          }}
                          placeholder="Mô tả chi tiết"
                          className="flex-1 rounded border px-2 py-1 text-sm"
                          rows={2}
                        />
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          onClick={() => {
                            const newExps = [...experiences]
                            newExps[idx].details = newExps[idx].details.filter((_: string, i: number) => i !== detailIdx)
                            if (newExps[idx].details.length === 0) newExps[idx].details = [""]
                            updateSection(index, newExps)
                          }}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    ))}
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        const newExps = [...experiences]
                        newExps[idx].details.push("")
                        updateSection(index, newExps)
                      }}
                    >
                      <Plus className="mr-1 h-3 w-3" /> Thêm mô tả
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
            <Button
              variant="outline"
              size="sm"
              onClick={() => updateSection(index, [...experiences, { company: "", role: "", period: "", details: [""] }])}
            >
              <Plus className="mr-2 h-4 w-4" /> Thêm kinh nghiệm
            </Button>
          </div>
        )
      }

      case "education": {
        const education = (content as EducationItem[]) || []
        return (
          <div className="space-y-3">
            {education.map((edu, idx) => (
              <Card key={idx} className="p-3">
                <div className="mb-2 flex justify-between">
                  <h4 className="text-sm font-medium">Học vấn {idx + 1}</h4>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6"
                    onClick={() => {
                      const newEdu = education.filter((_, i) => i !== idx)
                      updateSection(index, newEdu.length > 0 ? newEdu : [{ school: "", degree: "", period: "" }])
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
                <div className="space-y-2">
                  <input
                    type="text"
                    value={edu.school}
                    onChange={(e) => {
                      const newEdu = [...education]
                      newEdu[idx].school = e.target.value
                      updateSection(index, newEdu)
                    }}
                    placeholder="Tên trường"
                    className="w-full rounded border px-2 py-1 text-sm"
                  />
                  <input
                    type="text"
                    value={edu.degree}
                    onChange={(e) => {
                      const newEdu = [...education]
                      newEdu[idx].degree = e.target.value
                      updateSection(index, newEdu)
                    }}
                    placeholder="Bằng cấp"
                    className="w-full rounded border px-2 py-1 text-sm"
                  />
                  <input
                    type="text"
                    value={edu.period}
                    onChange={(e) => {
                      const newEdu = [...education]
                      newEdu[idx].period = e.target.value
                      updateSection(index, newEdu)
                    }}
                    placeholder="Thời gian (VD: 2016 - 2020)"
                    className="w-full rounded border px-2 py-1 text-sm"
                  />
                </div>
              </Card>
            ))}
            <Button
              variant="outline"
              size="sm"
              onClick={() => updateSection(index, [...education, { school: "", degree: "", period: "" }])}
            >
              <Plus className="mr-2 h-4 w-4" /> Thêm học vấn
            </Button>
          </div>
        )
      }

      default:
        return <div className="text-sm text-slate-500">Section type không được hỗ trợ</div>
    }
  }

  // Render CV Preview
  const renderCVPreview = () => {
    const leftSections = sections.filter((s) => s.position === "left").sort((a, b) => a.order - b.order)
    const rightSections = sections.filter((s) => s.position === "right").sort((a, b) => a.order - b.order)

    const showPhoto = template.templateConfig.components?.header?.showPhoto ?? true
    const photoShape = template.templateConfig.components?.header?.photoShape ?? "round"
    const photoSize = template.templateConfig.components?.header?.photoSize ?? "120px"

    return (
      <div
        ref={previewRef}
        className="mx-auto bg-white shadow-2xl"
        style={{
          width: "210mm",
          minHeight: "297mm",
          fontFamily: fontFamily,
          fontSize: `${14 * fontSize}px`,
          lineHeight: spacing,
          color: "#333333",
        }}
      >
        <div className="grid" style={{ gridTemplateColumns: "30% 70%" }}>
          {/* Left column */}
          <div className="p-8" style={{ backgroundColor: primaryColor, color: "#ffffff" }}>
            {/* Avatar ở góc trái trên */}
            {showPhoto && avatarUrl && (
              <div className="mb-6 flex justify-center">
                <div 
                  className={`overflow-hidden border-4 border-white/40 ${photoShape === 'round' ? 'rounded-full' : 'rounded-lg'}`}
                  style={{ width: photoSize, height: photoSize }}
                >
                  <Image
                    src={avatarUrl}
                    alt="Avatar"
                    width={parseInt(photoSize)}
                    height={parseInt(photoSize)}
                    className="h-full w-full object-cover"
                    unoptimized
                  />
                </div>
              </div>
            )}

            {leftSections.map((section) => (
              <div key={section.sectionId} className="mb-6">
                <h3
                  className="mb-3 text-sm font-bold uppercase tracking-wider"
                  style={{ fontFamily: fontFamily }}
                >
                  {section.label}
                </h3>
                {renderSectionPreview(section)}
              </div>
            ))}
          </div>

          {/* Right column */}
          <div className="p-8 bg-white">
            {rightSections.map((section) => (
              <div key={section.sectionId} className="mb-6">
                <h3
                  className="mb-3 border-b-2 pb-1 text-lg font-bold uppercase"
                  style={{ 
                    fontFamily: fontFamily, 
                    color: primaryColor,
                    borderColor: primaryColor 
                  }}
                >
                  {section.label}
                </h3>
                {renderSectionPreview(section)}
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  const renderSectionPreview = (section: CVSection) => {
    const content = section.content

    switch (section.sectionId) {
      case "profile": {
        const profile = content as ProfileContent
        
        return (
          <div className="space-y-2">
            <h2 
              className="text-2xl font-bold cursor-text hover:ring-1 hover:ring-blue-400 p-1"
              contentEditable
              suppressContentEditableWarning
              onBlur={(e) => {
                const index = sections.findIndex(s => s.sectionId === section.sectionId)
                if (index >= 0) {
                  updateSection(index, { ...profile, fullName: e.currentTarget.textContent || "" })
                }
              }}
            >
              {profile.fullName || "Họ và tên"}
            </h2>
            <p 
              className="text-base font-medium opacity-90 cursor-text hover:ring-1 hover:ring-blue-400 p-1"
              contentEditable
              suppressContentEditableWarning
              onBlur={(e) => {
                const index = sections.findIndex(s => s.sectionId === section.sectionId)
                if (index >= 0) {
                  updateSection(index, { ...profile, jobTitle: e.currentTarget.textContent || "" })
                }
              }}
            >
              {profile.jobTitle || "Chức danh"}
            </p>
            <p 
              className="text-sm opacity-80 cursor-text hover:ring-1 hover:ring-blue-400 p-1"
              contentEditable
              suppressContentEditableWarning
              onBlur={(e) => {
                const index = sections.findIndex(s => s.sectionId === section.sectionId)
                if (index >= 0) {
                  updateSection(index, { ...profile, summary: e.currentTarget.textContent || "" })
                }
              }}
            >
              {profile.summary || "Giới thiệu bản thân"}
            </p>
          </div>
        )
      }

      case "contact": {
        const contact = content as ContactContent
        return (
          <div className="space-y-1 text-sm">
            {contact.email && (
              <div 
                className="cursor-text hover:ring-1 hover:ring-blue-400 p-1"
                contentEditable
                suppressContentEditableWarning
                onBlur={(e) => {
                  const index = sections.findIndex(s => s.sectionId === section.sectionId)
                  if (index >= 0) {
                    updateSection(index, { ...contact, email: e.currentTarget.textContent?.replace("📧 ", "") || "" })
                  }
                }}
              >
                📧 {contact.email}
              </div>
            )}
            {contact.phone && (
              <div 
                className="cursor-text hover:ring-1 hover:ring-blue-400 p-1"
                contentEditable
                suppressContentEditableWarning
                onBlur={(e) => {
                  const index = sections.findIndex(s => s.sectionId === section.sectionId)
                  if (index >= 0) {
                    updateSection(index, { ...contact, phone: e.currentTarget.textContent?.replace("📞 ", "") || "" })
                  }
                }}
              >
                📞 {contact.phone}
              </div>
            )}
            {contact.address && (
              <div 
                className="cursor-text hover:ring-1 hover:ring-blue-400 p-1"
                contentEditable
                suppressContentEditableWarning
                onBlur={(e) => {
                  const index = sections.findIndex(s => s.sectionId === section.sectionId)
                  if (index >= 0) {
                    updateSection(index, { ...contact, address: e.currentTarget.textContent?.replace("📍 ", "") || "" })
                  }
                }}
              >
                📍 {contact.address}
              </div>
            )}
            {contact.website && (
              <div 
                className="cursor-text hover:ring-1 hover:ring-blue-400 p-1"
                contentEditable
                suppressContentEditableWarning
                onBlur={(e) => {
                  const index = sections.findIndex(s => s.sectionId === section.sectionId)
                  if (index >= 0) {
                    updateSection(index, { ...contact, website: e.currentTarget.textContent?.replace("🌐 ", "") || "" })
                  }
                }}
              >
                🌐 {contact.website}
              </div>
            )}
            {contact.linkedin && (
              <div 
                className="cursor-text hover:ring-1 hover:ring-blue-400 p-1"
                contentEditable
                suppressContentEditableWarning
                onBlur={(e) => {
                  const index = sections.findIndex(s => s.sectionId === section.sectionId)
                  if (index >= 0) {
                    updateSection(index, { ...contact, linkedin: e.currentTarget.textContent?.replace("💼 ", "") || "" })
                  }
                }}
              >
                💼 {contact.linkedin}
              </div>
            )}
          </div>
        )
      }

      case "skills": {
        const skills = (content as SkillItem[]) || []
        return (
          <div className="space-y-3">
            {skills.map((skill, idx) => (
              <div key={idx}>
                <h4 
                  className="font-semibold cursor-text hover:ring-1 hover:ring-blue-400 p-1 mb-1"
                  contentEditable
                  suppressContentEditableWarning
                  onBlur={(e) => {
                    const index = sections.findIndex(s => s.sectionId === section.sectionId)
                    if (index >= 0) {
                      const newSkills = [...skills]
                      newSkills[idx].name = e.currentTarget.textContent || ""
                      updateSection(index, newSkills)
                    }
                  }}
                >
                  {skill.name}
                </h4>
                {skill.description && (
                  <p 
                    className="text-sm text-slate-600 cursor-text hover:ring-1 hover:ring-blue-400 p-1"
                    contentEditable
                    suppressContentEditableWarning
                    onBlur={(e) => {
                      const index = sections.findIndex(s => s.sectionId === section.sectionId)
                      if (index >= 0) {
                        const newSkills = [...skills]
                        newSkills[idx].description = e.currentTarget.textContent || ""
                        updateSection(index, newSkills)
                      }
                    }}
                  >
                    {skill.description}
                  </p>
                )}
              </div>
            ))}
          </div>
        )
      }

      case "experience": {
        const experiences = (content as ExperienceItem[]) || []
        return (
          <div className="space-y-4">
            {experiences.map((exp, idx) => (
              <div key={idx} className="border-l-4 pl-4" style={{ borderColor: primaryColor }}>
                <div className="flex justify-between">
                  <h4 
                    className="font-bold cursor-text hover:ring-1 hover:ring-blue-400 p-1"
                    contentEditable
                    suppressContentEditableWarning
                    onBlur={(e) => {
                      const index = sections.findIndex(s => s.sectionId === section.sectionId)
                      if (index >= 0) {
                        const newExps = [...experiences]
                        newExps[idx].role = e.currentTarget.textContent || ""
                        updateSection(index, newExps)
                      }
                    }}
                  >
                    {exp.role}
                  </h4>
                  <span 
                    className="text-sm text-slate-500 cursor-text hover:ring-1 hover:ring-blue-400 p-1"
                    contentEditable
                    suppressContentEditableWarning
                    onBlur={(e) => {
                      const index = sections.findIndex(s => s.sectionId === section.sectionId)
                      if (index >= 0) {
                        const newExps = [...experiences]
                        newExps[idx].period = e.currentTarget.textContent || ""
                        updateSection(index, newExps)
                      }
                    }}
                  >
                    {exp.period}
                  </span>
                </div>
                <p 
                  className="italic text-sm text-slate-600 cursor-text hover:ring-1 hover:ring-blue-400 p-1"
                  contentEditable
                  suppressContentEditableWarning
                  onBlur={(e) => {
                    const index = sections.findIndex(s => s.sectionId === section.sectionId)
                    if (index >= 0) {
                      const newExps = [...experiences]
                      newExps[idx].company = e.currentTarget.textContent || ""
                      updateSection(index, newExps)
                    }
                  }}
                >
                  {exp.company}
                </p>
                <ul className="mt-2 space-y-1 text-sm">
                  {exp.details.map((detail: string, detailIdx: number) => (
                    <li 
                      key={detailIdx}
                      className="cursor-text hover:ring-1 hover:ring-blue-400 p-1"
                      contentEditable
                      suppressContentEditableWarning
                      onBlur={(e) => {
                        const index = sections.findIndex(s => s.sectionId === section.sectionId)
                        if (index >= 0) {
                          const newExps = [...experiences]
                          newExps[idx].details[detailIdx] = e.currentTarget.textContent?.replace("• ", "") || ""
                          updateSection(index, newExps)
                        }
                      }}
                    >
                      • {detail}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )
      }

      case "education": {
        const education = (content as EducationItem[]) || []
        return (
          <div className="space-y-3">
            {education.map((edu, idx) => (
              <div key={idx}>
                <h4 
                  className="font-bold cursor-text hover:ring-1 hover:ring-blue-400 p-1"
                  contentEditable
                  suppressContentEditableWarning
                  onBlur={(e) => {
                    const index = sections.findIndex(s => s.sectionId === section.sectionId)
                    if (index >= 0) {
                      const newEdu = [...education]
                      newEdu[idx].school = e.currentTarget.textContent || ""
                      updateSection(index, newEdu)
                    }
                  }}
                >
                  {edu.school}
                </h4>
                <p 
                  className="text-sm cursor-text hover:ring-1 hover:ring-blue-400 p-1"
                  contentEditable
                  suppressContentEditableWarning
                  onBlur={(e) => {
                    const index = sections.findIndex(s => s.sectionId === section.sectionId)
                    if (index >= 0) {
                      const newEdu = [...education]
                      newEdu[idx].degree = e.currentTarget.textContent || ""
                      updateSection(index, newEdu)
                    }
                  }}
                >
                  {edu.degree}
                </p>
                <p 
                  className="text-xs text-slate-500 cursor-text hover:ring-1 hover:ring-blue-400 p-1"
                  contentEditable
                  suppressContentEditableWarning
                  onBlur={(e) => {
                    const index = sections.findIndex(s => s.sectionId === section.sectionId)
                    if (index >= 0) {
                      const newEdu = [...education]
                      newEdu[idx].period = e.currentTarget.textContent || ""
                      updateSection(index, newEdu)
                    }
                  }}
                >
                  {edu.period}
                </p>
              </div>
            ))}
          </div>
        )
      }

      default:
        return null
    }
  }

  const renderSidebarContent = () => {
    switch (activeTab) {
      case "design":
        return (
          <div className="space-y-6">
            <div>
              <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide">Ảnh đại diện</h3>
              <div className="space-y-3">
                <div className="flex justify-center">
                  <div className="relative h-32 w-32 rounded-full overflow-hidden border-4 border-slate-200 bg-slate-100">
                    {avatarUrl ? (
                      <Image
                        src={avatarUrl}
                        alt="Avatar"
                        width={128}
                        height={128}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-slate-400">
                        <span className="text-4xl">👤</span>
                      </div>
                    )}
                  </div>
                </div>
                <Input
                  type="text"
                  value={avatarUrl}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setAvatarUrl(e.target.value)}
                  placeholder="URL ảnh đại diện"
                  className="text-sm"
                />
                <p className="text-xs text-slate-500">Nhập URL hoặc upload ảnh để thay đổi ảnh đại diện</p>
              </div>
            </div>

            <div className="border-t pt-6">
              <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide">Font chữ</h3>
              <select
                value={fontFamily}
                onChange={(e) => setFontFamily(e.target.value)}
                className="w-full rounded border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
              >
                {FONT_OPTIONS.map((font) => (
                  <option key={font} value={font}>
                    {font}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide">Cỡ chữ</h3>
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <span className="text-xs text-slate-600">Nhỏ</span>
                  <input
                    type="range"
                    min="1.0"
                    max="2.0"
                    step="0.2"
                    value={fontSize}
                    onChange={(e) => setFontSize(parseFloat(e.target.value))}
                    className="flex-1"
                  />
                  <span className="text-xs text-slate-600">Siêu lớn</span>
                </div>
                <div className="text-center text-sm font-medium">{fontSize.toFixed(1)}</div>
              </div>
            </div>

            <div>
              <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide">Khoảng cách dòng</h3>
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <span className="text-xs text-slate-600">1.0</span>
                  <input
                    type="range"
                    min="1.0"
                    max="2.0"
                    step="0.1"
                    value={spacing}
                    onChange={(e) => setSpacing(parseFloat(e.target.value))}
                    className="flex-1"
                  />
                  <span className="text-xs text-slate-600">2.0</span>
                </div>
                <div className="text-center text-sm font-medium">{spacing.toFixed(1)}</div>
              </div>
            </div>

            <div>
              <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide">Màu chủ đề</h3>
              <div className="mb-3 flex gap-2">
                {PRESET_COLORS.map((color) => (
                  <button
                    key={color}
                    onClick={() => setPrimaryColor(color)}
                    className={`h-10 w-10 rounded-full border-2 ${
                      primaryColor === color ? "border-blue-500" : "border-slate-300"
                    }`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
              <div className="relative h-48 rounded-lg border border-slate-300 overflow-hidden">
                <input
                  type="color"
                  value={primaryColor}
                  onChange={(e) => setPrimaryColor(e.target.value)}
                  className="absolute inset-0 h-full w-full cursor-pointer border-0"
                  style={{
                    background: `linear-gradient(to bottom, 
                      rgba(255, 255, 255, 0) 0%, 
                      rgba(255, 255, 255, 0) 50%, 
                      rgba(0, 0, 0, 1) 100%),
                      linear-gradient(to right, 
                      rgba(255, 0, 0, 1) 0%, 
                      rgba(255, 255, 0, 1) 17%, 
                      rgba(0, 255, 0, 1) 33%, 
                      rgba(0, 255, 255, 1) 50%, 
                      rgba(0, 0, 255, 1) 67%, 
                      rgba(255, 0, 255, 1) 83%, 
                      rgba(255, 0, 0, 1) 100%)`
                  }}
                />
              </div>
            </div>
          </div>
        )

      case "sections":
        return (
          <div className="space-y-4">
            <h3 className="text-sm font-semibold">Quản lý Sections</h3>
            <div className="space-y-2">
              {sections.map((section, index) => (
                <div
                  key={section.sectionId}
                  className="flex items-center gap-2 rounded border bg-white p-2 text-sm"
                >
                  <GripVertical className="h-4 w-4 text-slate-400" />
                  <span className="flex-1 font-medium">{section.label}</span>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6"
                      onClick={() => moveSection(index, "up")}
                      disabled={index === 0}
                    >
                      <ArrowUp className="h-3 w-3" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6"
                      onClick={() => moveSection(index, "down")}
                      disabled={index === sections.length - 1}
                    >
                      <ArrowDown className="h-3 w-3" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 text-red-500"
                      onClick={() => deleteSection(index)}
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-4">
              <h3 className="mb-3 text-sm font-semibold">Chỉnh sửa nội dung</h3>
              <div className="space-y-4">
                {sections.map((section, index) => (
                  <div key={section.sectionId} className="rounded border p-3">
                    <h4 className="mb-2 font-medium text-sm">{section.label}</h4>
                    {renderSectionEditor(section, index)}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )

      default:
        return (
          <div className="py-8 text-center text-sm text-slate-500">
            Tính năng đang phát triển
          </div>
        )
    }
  }

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
      </div>
    )
  }

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      {/* Left sidebar */}
      <aside className="flex w-80 flex-col border-r bg-white">
        {/* Sidebar header */}
        <div className="border-b p-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold flex items-center gap-2">
              <FileText className="h-5 w-5 text-green-600" />
              {cvName}
            </h2>
          </div>
          
          {/* Action buttons */}
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => setShowPreview(true)} className="flex-1">
              <Eye className="mr-1 h-4 w-4" />
              Xem trước
            </Button>
            <Button size="sm" onClick={handleSave} disabled={saving} className="flex-1 bg-green-600 hover:bg-green-700">
              {saving ? (
                <Loader2 className="mr-1 h-4 w-4 animate-spin" />
              ) : (
                <Save className="mr-1 h-4 w-4" />
              )}
              Lưu CV
            </Button>
          </div>
        </div>

        {/* Sidebar navigation */}
        <nav className="border-b">
          <button
            onClick={() => setActiveTab("design")}
            className={`flex w-full items-center gap-3 px-4 py-3 text-sm font-medium transition-colors ${
              activeTab === "design"
                ? "border-l-4 border-green-600 bg-green-50 text-green-700"
                : "text-slate-700 hover:bg-slate-50"
            }`}
          >
            <Palette className="h-4 w-4" />
            Thiết kế & Font
          </button>
          <button
            onClick={() => setActiveTab("sections")}
            className={`flex w-full items-center gap-3 px-4 py-3 text-sm font-medium transition-colors ${
              activeTab === "sections"
                ? "border-l-4 border-green-600 bg-green-50 text-green-700"
                : "text-slate-700 hover:bg-slate-50"
            }`}
          >
            <Plus className="h-4 w-4" />
            Thêm mục
          </button>
          <button
            onClick={() => setActiveTab("layout")}
            className={`flex w-full items-center gap-3 px-4 py-3 text-sm font-medium transition-colors ${
              activeTab === "layout"
                ? "border-l-4 border-green-600 bg-green-50 text-green-700"
                : "text-slate-700 hover:bg-slate-50"
            }`}
          >
            <Layout className="h-4 w-4" />
            Bố cục
          </button>
          <button
            onClick={() => setActiveTab("templates")}
            className={`flex w-full items-center gap-3 px-4 py-3 text-sm font-medium transition-colors ${
              activeTab === "templates"
                ? "border-l-4 border-green-600 bg-green-50 text-green-700"
                : "text-slate-700 hover:bg-slate-50"
            }`}
          >
            <FileText className="h-4 w-4" />
            Đổi mẫu CV
          </button>
          <button
            onClick={() => setActiveTab("suggestions")}
            className={`flex w-full items-center gap-3 px-4 py-3 text-sm font-medium transition-colors ${
              activeTab === "suggestions"
                ? "border-l-4 border-green-600 bg-green-50 text-green-700"
                : "text-slate-700 hover:bg-slate-50"
            }`}
          >
            <Lightbulb className="h-4 w-4" />
            Gợi ý viết CV
          </button>
          <button
            onClick={() => setActiveTab("library")}
            className={`flex w-full items-center gap-3 px-4 py-3 text-sm font-medium transition-colors ${
              activeTab === "library"
                ? "border-l-4 border-green-600 bg-green-50 text-green-700"
                : "text-slate-700 hover:bg-slate-50"
            }`}
          >
            <Library className="h-4 w-4" />
            Thư viện CV
          </button>
        </nav>

        {/* Sidebar content */}
        <div className="flex-1 overflow-y-auto p-4">
          {renderSidebarContent()}
        </div>
      </aside>

      {/* Main content - CV Preview */}
      <main className="flex-1 overflow-y-auto bg-slate-100 p-6">
        <div className="flex justify-center">
          <div className="relative">
            {/* Zoom controls */}
            <div className="absolute -bottom-12 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-white rounded-full px-4 py-2 shadow-lg">
              <button className="text-slate-600 hover:text-slate-900">
                <span className="text-lg">−</span>
              </button>
              <span className="text-sm font-medium">100%</span>
              <button className="text-slate-600 hover:text-slate-900">
                <span className="text-lg">+</span>
              </button>
            </div>
            
            {renderCVPreview()}
          </div>
        </div>
      </main>

      {/* Preview Modal */}
      {showPreview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="max-h-[90vh] w-full max-w-6xl overflow-auto rounded-lg bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-bold">Xem trước CV</h2>
              <div className="flex gap-2">
                <Button variant="outline" onClick={handleExportPDF} disabled={exporting}>
                  {exporting ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <FileDown className="mr-2 h-4 w-4" />
                  )}
                  Xuất PDF
                </Button>
                <Button onClick={() => setShowPreview(false)}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>
            <div className="flex justify-center">{renderCVPreview()}</div>
          </div>
        </div>
      )}
    </div>
  )
}
