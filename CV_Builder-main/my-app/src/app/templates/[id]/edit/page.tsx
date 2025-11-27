"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import CVEditor from "@/components/cv-editor"
import apiClient from "@/lib/apiClient"
import type { CVTemplate, CVData } from "@/types/cv"
import { Spinner } from "@/components/ui/spinner"
import { toast } from "sonner"

export default function EditTemplatePage() {
  const params = useParams()
  const templateId = params?.id as string
  const [template, setTemplate] = useState<CVTemplate | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let isMounted = true
    if (!templateId) return

    const fetchTemplate = async () => {
      setLoading(true)
      setError(null)
      try {
        type TemplateResponse = CVTemplate | { result?: CVTemplate }
        const data = await apiClient.get<TemplateResponse>(`/templates/${templateId}`)

        const resolved: CVTemplate | null = (() => {
          if (!data) return null
          if ("templateStructure" in data && data.templateStructure) return data
          if ("result" in data && data.result) return data.result
          return null
        })()

        if (!resolved) {
          throw new Error("Template response không hợp lệ")
        }

        if (isMounted) setTemplate(resolved)
      } catch (err) {
        console.error(err)
        if (isMounted) {
          setError("Không tải được template. Vui lòng thử lại.")
          toast.error("Tải template thất bại")
        }
      } finally {
        if (isMounted) setLoading(false)
      }
    }

    fetchTemplate()

    return () => {
      isMounted = false
    }
  }, [templateId])

  const handleSave = async (payload: CVData) => {
    try {
      await apiClient.post("/cvs", payload)
      toast.success("Đã lưu CV thành công")
    } catch (err) {
      console.error(err)
      toast.error("Không thể lưu CV. Vui lòng thử lại")
      throw err
    }
  }

  if (!templateId) {
    return <div className="p-8 text-center text-sm text-slate-500">Thiếu mã template</div>
  }

  return (
    <div className="min-h-screen bg-slate-100 py-8">
      <div className="container mx-auto">
        {loading && (
          <div className="flex h-64 items-center justify-center text-slate-500">
            <Spinner className="h-6 w-6" />
          </div>
        )}

        {!loading && error && (
          <div className="rounded-lg border border-red-100 bg-red-50 p-6 text-red-700">
            {error}
          </div>
        )}

        {!loading && template && <CVEditor template={template} onSave={handleSave} />}
      </div>
    </div>
  )
}
