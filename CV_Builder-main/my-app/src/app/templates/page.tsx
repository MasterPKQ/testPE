"use client"

import { useEffect, useState } from "react"
import { Template, TEMPLATES_STORAGE_KEY } from "@/types/template"
import TemplateCard from "@/components/template-card"
import CreateCVDialog from "@/components/create-cv-dialog"
import { apiClient } from "@/lib/apiClient"

type ApiTemplate = {
  id: number
  name: string
  description: string
  category?: string
  style?: string
  thumbnailUrl?: string
  templateConfig?: string
  isPremium?: boolean
  createdAt?: string
  updatedAt?: string
}

export default function TemplatesPage() {
  const [templates, setTemplates] = useState<Template[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [selectedCategory, setSelectedCategory] = useState<string>("all")
  const [selectedStyle, setSelectedStyle] = useState<string>("")
  const [dialogOpen, setDialogOpen] = useState(false)
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null)

  useEffect(() => {
    const fetchTemplates = async () => {
      setLoading(true)
      setError(null)
      try {
        // Xây dựng URL với filter params
        let endpoint = '/templates'
        const params = new URLSearchParams()
        
        if (selectedCategory !== "all") {
          params.append("category", selectedCategory)
        }
        if (selectedStyle) {
          params.append("style", selectedStyle)
        }
        
        if (params.toString()) {
          endpoint = `/templates/filter?${params.toString()}`
        }
        
        console.log(`Fetching templates from API: ${endpoint}`)
        const body = await apiClient.get<{ result: ApiTemplate[] }>(endpoint)
        const apiTemplates: ApiTemplate[] = body.result || []
        const mapped: Template[] = apiTemplates.map((a) => ({
          id: a.id,
          name: a.name,
          title: a.name,
          description: a.description,
          content: a.templateConfig || "",
          updatedAt: a.updatedAt || a.createdAt,
          thumbnailUrl: a.thumbnailUrl || "",
          category: (a.category as Template['category']) || 'IT',
          style: (a.style as Template['style']) || 'modern',
          isPremium: a.isPremium || false,
          createdAt: a.createdAt,
        }))
        setTemplates(mapped)
        // persist to localStorage for editor fallback
        try {
          localStorage.setItem(TEMPLATES_STORAGE_KEY, JSON.stringify(mapped))
        } catch {
          // ignore localStorage errors
        }
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : String(err)
        setError(message || "Failed to load templates")
        // fallback to localStorage
        const raw = localStorage.getItem(TEMPLATES_STORAGE_KEY)
        const parsed: Template[] = raw ? JSON.parse(raw) : []
        setTemplates(parsed)
      } finally {
        setLoading(false)
      }
    }

    fetchTemplates()
  }, [selectedCategory, selectedStyle])

  const handleTemplateClick = (template: Template) => {
    setSelectedTemplate(template)
    setDialogOpen(true)
  }

  const handleCreateCV = (option: string, template: Template | null) => {
    // Logic based on selected option
    if (!template) return
    
    switch (option) {
      case "previous":
        // Load previous CV content - implement later
        window.location.href = `/templates/${template.id}/edit?mode=previous`
        break
      case "template":
        // Use template suggestion
        window.location.href = `/templates/${template.id}/edit?mode=template`
        break
      case "upload":
        // Upload from computer/LinkedIn - implement later
        window.location.href = `/templates/${template.id}/edit?mode=upload`
        break
      case "scratch":
      default:
        // Start from scratch
        window.location.href = `/templates/${template.id}/edit`
        break
    }
  }

  return (
    <div className="px-20 py-10">
      <header className="mb-6">
        <h1 className="text-3xl font-extrabold">Mẫu CV xin việc tiếng Việt, Anh, Nhật, Trung chuẩn 2025</h1>
        <p className="text-sm text-muted-foreground mt-2">Tuyển chọn các mẫu CV đa dạng phong cách, giúp bạn tạo dấu ấn cá nhân và kết nối mạnh mẽ hơn với nhà tuyển dụng.</p>
      </header>

      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3 flex-wrap">
          <button 
            onClick={() => { setSelectedCategory("all"); setSelectedStyle(""); }}
            className={`px-3 py-1 rounded-full text-sm ${selectedCategory === "all" ? "bg-emerald-500 text-white" : "border"}`}
          >
            Tất cả
          </button>
          <button 
            onClick={() => { setSelectedCategory("all"); setSelectedStyle("simple"); }}
            className={`px-3 py-1 rounded-full text-sm ${selectedStyle === "simple" ? "bg-emerald-500 text-white" : "border"}`}
          >
            Đơn giản
          </button>
          <button 
            onClick={() => { setSelectedCategory("all"); setSelectedStyle("professional"); }}
            className={`px-3 py-1 rounded-full text-sm ${selectedStyle === "professional" ? "bg-emerald-500 text-white" : "border"}`}
          >
            Chuyên nghiệp
          </button>
          <button 
            onClick={() => { setSelectedCategory("all"); setSelectedStyle("modern"); }}
            className={`px-3 py-1 rounded-full text-sm ${selectedStyle === "modern" ? "bg-emerald-500 text-white" : "border"}`}
          >
            Hiện đại
          </button>
          <button 
            onClick={() => { setSelectedCategory("all"); setSelectedStyle("impressive"); }}
            className={`px-3 py-1 rounded-full text-sm ${selectedStyle === "impressive" ? "bg-emerald-500 text-white" : "border"}`}
          >
            Ấn tượng
          </button>
          <button 
            onClick={() => { setSelectedCategory("all"); setSelectedStyle("harvard"); }}
            className={`px-3 py-1 rounded-full text-sm ${selectedStyle === "harvard" ? "bg-emerald-500 text-white" : "border"}`}
          >
            Harvard
          </button>
          <button 
            onClick={() => { setSelectedCategory("all"); setSelectedStyle("ats"); }}
            className={`px-3 py-1 rounded-full text-sm ${selectedStyle === "ats" ? "bg-emerald-500 text-white" : "border"}`}
          >
            ATS
          </button>
        </div>
      </div>

      {loading && <div className="flex justify-center items-center py-20">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500"></div>
          <p className="mt-4 text-muted-foreground">Đang tải mẫu CV...</p>
        </div>
      </div>}
      
      {error && <div className="text-sm text-red-600 mb-4 bg-red-50 p-4 rounded-lg border border-red-200">
        <strong>Lỗi:</strong> {error}
      </div>}

      {!loading && templates.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 px-6">
          <div className="text-center max-w-md">
            <svg className="mx-auto h-24 w-24 text-muted-foreground/40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <h3 className="mt-6 text-2xl font-bold">Không tìm thấy mẫu CV nào</h3>
            <p className="mt-3 text-muted-foreground">
              Hiện tại chưa có mẫu CV nào phù hợp với bộ lọc của bạn. Hãy thử chọn bộ lọc khác hoặc xóa bộ lọc để xem tất cả mẫu.
            </p>
            <div className="mt-8">
              <button
                onClick={() => { setSelectedCategory("all"); setSelectedStyle(""); }}
                className="bg-emerald-500 hover:bg-emerald-600 text-white px-6 py-3 rounded-lg font-medium transition-colors"
              >
                Xem tất cả mẫu
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {templates.map((t) => (
            <TemplateCard key={t.id} template={t} onClick={() => handleTemplateClick(t)} />
          ))}
        </div>
      )}

      <CreateCVDialog
        isOpen={dialogOpen}
        onClose={() => setDialogOpen(false)}
        template={selectedTemplate}
        onCreateCV={handleCreateCV}
      />
    </div>
  )
}
