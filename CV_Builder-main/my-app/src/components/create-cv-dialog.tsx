"use client"

import { useState } from "react"
import { X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Template } from "@/types/template"

type Props = {
  isOpen: boolean
  onClose: () => void
  template: Template | null
  onCreateCV: (option: string, template: Template | null) => void
}

export default function CreateCVDialog({ isOpen, onClose, template, onCreateCV }: Props) {
  const [selectedOption, setSelectedOption] = useState<string>("scratch")

  if (!isOpen) return null

  const handleCreate = () => {
    onCreateCV(selectedOption, template)
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-background rounded-lg max-w-md w-full shadow-xl">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-bold text-emerald-600">Bạn muốn tạo CV từ?</h2>
          <button
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Options */}
        <div className="p-6 space-y-4">
          <label className="flex items-start gap-3 cursor-pointer group">
            <input
              type="radio"
              name="cv-option"
              value="previous"
              checked={selectedOption === "previous"}
              onChange={(e) => setSelectedOption(e.target.value)}
              className="mt-1 w-4 h-4 text-emerald-600 focus:ring-emerald-500"
            />
            <div className="flex-1">
              <div className="font-medium group-hover:text-emerald-600 transition-colors">
                Nội dung CV đã tạo trước đó
              </div>
            </div>
          </label>

          <label className="flex items-start gap-3 cursor-pointer group">
            <input
              type="radio"
              name="cv-option"
              value="template"
              checked={selectedOption === "template"}
              onChange={(e) => setSelectedOption(e.target.value)}
              className="mt-1 w-4 h-4 text-emerald-600 focus:ring-emerald-500"
            />
            <div className="flex-1">
              <div className="font-medium group-hover:text-emerald-600 transition-colors">
                Nội dung từ Profile
              </div>
            </div>
          </label>


          <label className="flex items-start gap-3 cursor-pointer group">
            <input
              type="radio"
              name="cv-option"
              value="scratch"
              checked={selectedOption === "scratch"}
              onChange={(e) => setSelectedOption(e.target.value)}
              className="mt-1 w-4 h-4 text-emerald-600 focus:ring-emerald-500"
            />
            <div className="flex-1">
              <div className="font-medium group-hover:text-emerald-600 transition-colors">
                Tạo CV từ đầu
              </div>
              <div className="text-sm text-muted-foreground mt-1">
                Bắt đầu từ một khung CV trắng không có nội dung gợi ý
              </div>
            </div>
          </label>
        </div>

        {/* Footer */}
        <div className="p-6 border-t">
          <Button
            onClick={handleCreate}
            className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-medium py-3"
          >
            Tạo CV
          </Button>
        </div>
      </div>
    </div>
  )
}
