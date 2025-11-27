"use client"

import { useState } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Template } from "@/types/template"

type Props = {
  initial?: Template | null
  onSave?: (t: Template) => void
}

export default function TemplateEditor({ initial, onSave }: Props) {
  const [title, setTitle] = useState(initial?.name ?? "")
  const [content, setContent] = useState(initial?.templateConfig ? JSON.stringify(initial.templateConfig) : "")
  const [saving, setSaving] = useState(false)

  const handleSave = () => {
    if (!title.trim()) return
    setSaving(true)
    const template: Template = {
      id: initial?.id ?? Date.now(),
      name: title.trim(),
      description: initial?.description ?? "",
      category: initial?.category ?? 'IT',
      style: initial?.style ?? 'modern',
      thumbnailUrl: initial?.thumbnailUrl ?? "",
      isPremium: initial?.isPremium ?? false,
      templateConfig: content ? JSON.parse(content) : undefined,
      createdAt: initial?.createdAt,
      updatedAt: new Date().toISOString(),
    }
    try {
      onSave?.(template)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium mb-1">Title</label>
        <Input value={title} onChange={(e) => setTitle(e.target.value)} />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">Content</label>
        <textarea
          className="w-full rounded-md border px-3 py-2 min-h-[200px]"
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />
      </div>
      <div className="flex gap-2">
        <Button onClick={handleSave} disabled={saving || !title.trim()}>
          {saving ? "Saving..." : "Save"}
        </Button>
      </div>
    </div>
  )
}
