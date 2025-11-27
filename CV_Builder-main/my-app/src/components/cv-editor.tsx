"use client"

import Image from "next/image"
import { type RefObject, useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { CVTemplate, CVData, CVFieldData, WorkExperience, Award, Certificate, CustomStyles } from "@/types/cv"
import { ArrowDown, ArrowUp, Eye, FileDown, Plus, Save, Trash2 } from "lucide-react"
import { toast } from "sonner"

const fontChoices = ["Open Sans", "Montserrat", "Roboto", "Inter", "Lato", "Poppins", "Nunito", "Playfair Display"]
const fontSizes = ["12px", "13px", "14px", "15px", "16px"]
const sidebarSections = new Set(["Profile", "Education", "Skills", "Hobbies"])

const defaultWorkExperience = (): WorkExperience => ({
  position: "",
  company: "",
  yearRange: "",
  responsibilities: [""],
})

const defaultAward = (): Award => ({ awardName: "", year: "" })
const defaultCertificate = (): Certificate => ({ certificateName: "", year: "" })

const fieldLabels: Record<string, string> = {
  photo: "Ảnh đại diện",
  name: "Họ và tên",
  title: "Chức danh",
  summary: "Giới thiệu",
  phone: "Điện thoại",
  birth: "Ngày sinh",
  email: "Email",
  facebook: "Facebook",
  address: "Địa chỉ",
  school: "Trường học",
  major: "Chuyên ngành",
  degree: "Bằng cấp",
  year: "Năm",
  yearRange: "Khoảng thời gian",
  achievement: "Thành tích",
  communication: "Giao tiếp",
  teamwork: "Làm việc nhóm",
  problemSolving: "Giải quyết vấn đề",
  timeManagement: "Quản lý thời gian",
  itSkill: "Kỹ năng tin học",
  language: "Ngoại ngữ",
  hobbies: "Sở thích",
  careerObjective: "Mục tiêu nghề nghiệp",
  skillName: "Kỹ năng",
  level: "Trình độ",
}

type EditableTextProps = {
  value?: string
  placeholder: string
  onChange?: (value: string) => void
  className?: string
  multiline?: boolean
  readOnly?: boolean
}

function EditableText({ value, placeholder, onChange, className, multiline, readOnly }: EditableTextProps) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (readOnly) return
    if (ref.current && ref.current.innerText !== (value ?? "")) {
      ref.current.innerText = value ?? ""
    }
  }, [value, readOnly])

  if (readOnly) {
    return (
      <div
        className={className}
        style={{ whiteSpace: multiline ? "pre-wrap" : "normal" }}
      >
        {value?.length ? value : placeholder}
      </div>
    )
  }

  return (
    <div
      ref={ref}
      contentEditable
      data-placeholder={placeholder}
      suppressContentEditableWarning
      spellCheck={false}
      className={`editable ${className ?? ""}`}
      style={{ whiteSpace: multiline ? "pre-wrap" : "normal" }}
      onInput={(event) => {
        onChange?.((event.target as HTMLElement).innerText)
      }}
    />
  )
}

type CVEditorProps = {
  template: CVTemplate
  initialData?: CVData
  onSave: (cvData: CVData) => Promise<void>
}

export default function CVEditor({ template, initialData, onSave }: CVEditorProps) {
  const previewRef = useRef<HTMLDivElement | null>(null)
  const [saving, setSaving] = useState(false)
  const [previewOpen, setPreviewOpen] = useState(false)

  const baseData = initialData?.data ?? {}

  const [cvData, setCvData] = useState<CVFieldData>(() => ({
    ...baseData,
    workExperience: baseData.workExperience && baseData.workExperience.length ? baseData.workExperience : [defaultWorkExperience()],
    awards: baseData.awards && baseData.awards.length ? baseData.awards : [defaultAward()],
    certificates: baseData.certificates && baseData.certificates.length ? baseData.certificates : [defaultCertificate()],
  }))

  const [sectionOrder, setSectionOrder] = useState<string[]>(() => {
    if (initialData?.sectionOrder?.length) return initialData.sectionOrder
    return template.templateStructure.sections.map((section) => section.name)
  })

  const [customStyles, setCustomStyles] = useState<CustomStyles>(() => ({
    fonts: {
      body: initialData?.customStyles?.fonts?.body ?? template.designConfig.fonts.body,
      heading: initialData?.customStyles?.fonts?.heading ?? template.designConfig.fonts.heading,
      size: initialData?.customStyles?.fonts?.size ?? "14px",
    },
    colors: {
      primary: initialData?.customStyles?.colors?.primary ?? template.designConfig.colors.primary,
      secondary: initialData?.customStyles?.colors?.secondary ?? template.designConfig.colors.secondary,
    },
  }))

  const palette = {
    primary: customStyles.colors?.primary ?? template.designConfig.colors.primary,
    secondary: customStyles.colors?.secondary ?? template.designConfig.colors.secondary,
    textDark: template.designConfig.colors.textDark ?? "#2C2C2C",
    textLight: template.designConfig.colors.textLight ?? "#5C5C5C",
  }

  const fonts = {
    body: customStyles.fonts?.body ?? template.designConfig.fonts.body,
    heading: customStyles.fonts?.heading ?? template.designConfig.fonts.heading,
    size: customStyles.fonts?.size ?? "14px",
  }

  const orderedSidebarSections = sectionOrder.filter((name) => sidebarSections.has(name))
  const orderedMainSections = sectionOrder.filter((name) => !sidebarSections.has(name))

  const updateField = (field: string, value: string) => {
    setCvData((prev) => ({ ...prev, [field]: value }))
  }

  const updateWorkExperience = (index: number, key: keyof WorkExperience, value: string) => {
    setCvData((prev) => {
      const next = [...(prev.workExperience ?? [])]
      next[index] = { ...next[index], [key]: value }
      return { ...prev, workExperience: next }
    })
  }

  const updateResponsibility = (index: number, respIndex: number, value: string) => {
    setCvData((prev) => {
      const next = [...(prev.workExperience ?? [])]
      const responsibilities = [...(next[index].responsibilities ?? [])]
      responsibilities[respIndex] = value
      next[index] = { ...next[index], responsibilities }
      return { ...prev, workExperience: next }
    })
  }

  const addResponsibility = (index: number) => {
    setCvData((prev) => {
      const next = [...(prev.workExperience ?? [])]
      const responsibilities = [...(next[index].responsibilities ?? [])]
      responsibilities.push("")
      next[index] = { ...next[index], responsibilities }
      return { ...prev, workExperience: next }
    })
  }

  const removeResponsibility = (index: number, respIndex: number) => {
    setCvData((prev) => {
      const next = [...(prev.workExperience ?? [])]
      const responsibilities = next[index].responsibilities.filter((_, idx) => idx !== respIndex)
      next[index] = { ...next[index], responsibilities: responsibilities.length ? responsibilities : [""] }
      return { ...prev, workExperience: next }
    })
  }

  const addWorkExperience = () => {
    setCvData((prev) => ({
      ...prev,
      workExperience: [...(prev.workExperience ?? []), defaultWorkExperience()],
    }))
  }

  const removeWorkExperience = (index: number) => {
    setCvData((prev) => {
      const next = (prev.workExperience ?? []).filter((_, idx) => idx !== index)
      return { ...prev, workExperience: next.length ? next : [defaultWorkExperience()] }
    })
  }

  const updateAwards = (index: number, key: keyof Award, value: string) => {
    setCvData((prev) => {
      const next = [...(prev.awards ?? [])]
      next[index] = { ...next[index], [key]: value }
      return { ...prev, awards: next }
    })
  }

  const addAward = () => {
    setCvData((prev) => ({ ...prev, awards: [...(prev.awards ?? []), defaultAward()] }))
  }

  const removeAward = (index: number) => {
    setCvData((prev) => {
      const next = (prev.awards ?? []).filter((_, idx) => idx !== index)
      return { ...prev, awards: next.length ? next : [defaultAward()] }
    })
  }

  const updateCertificates = (index: number, key: keyof Certificate, value: string) => {
    setCvData((prev) => {
      const next = [...(prev.certificates ?? [])]
      next[index] = { ...next[index], [key]: value }
      return { ...prev, certificates: next }
    })
  }

  const addCertificate = () => {
    setCvData((prev) => ({ ...prev, certificates: [...(prev.certificates ?? []), defaultCertificate()] }))
  }

  const removeCertificate = (index: number) => {
    setCvData((prev) => {
      const next = (prev.certificates ?? []).filter((_, idx) => idx !== index)
      return { ...prev, certificates: next.length ? next : [defaultCertificate()] }
    })
  }

  const moveSection = (index: number, direction: -1 | 1) => {
    setSectionOrder((prev) => {
      const next = [...prev]
      const target = index + direction
      if (target < 0 || target >= next.length) return prev
      ;[next[index], next[target]] = [next[target], next[index]]
      return next
    })
  }

  const handleSave = async () => {
    if (!cvData.name?.trim()) {
      toast.error("Vui lòng nhập tên CV")
      return
    }

    setSaving(true)
    try {
      const payload: CVData = {
        templateId: template.id,
        name: cvData.name.trim(),
        data: cvData,
        customStyles,
        sectionOrder,
      }
      await onSave(payload)
    } catch (error) {
      console.error(error)
    } finally {
      setSaving(false)
    }
  }

  const handleExportPDF = async () => {
    if (!previewRef.current) return
    const html2pdf = (await import("html2pdf.js")).default
    const opt = {
      margin: 0,
      filename: `${cvData.name || "cv"}.pdf`,
      image: { type: "jpeg" as const, quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true },
      jsPDF: { unit: "mm", format: "a4", orientation: "portrait" as const },
    }
    await html2pdf().set(opt).from(previewRef.current).save()
  }

  const renderSkills = (readOnly = false) => {
    const skillsSection = template.templateStructure.sections.find((section) => section.name === "Skills")
    const fields = skillsSection?.fields ?? ["communication", "teamwork", "problemSolving", "timeManagement", "itSkill", "language"]
    return (
      <ul className="mt-4 grid grid-cols-1 gap-2">
        {fields.map((field) => (
          <li key={field} className="text-sm text-white/90">
            <EditableText
              value={(cvData[field] as string) || ""}
              placeholder={fieldLabels[field] || field}
              onChange={(value) => updateField(field, value)}
              readOnly={readOnly}
            />
          </li>
        ))}
      </ul>
    )
  }

  const renderWorkExperience = (readOnly = false) => (
    <div className="space-y-6">
      {(cvData.workExperience ?? []).map((exp, index) => (
        <div key={`exp-${index}`} className="border-l-4 pl-4" style={{ borderColor: palette.primary }}>
          {!readOnly && (
            <div className="flex justify-end -mt-2 -mr-2">
              <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => removeWorkExperience(index)}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          )}
          <div className="flex items-center justify-between gap-4">
            <EditableText
              value={exp.position}
              placeholder="Chức danh"
              onChange={(value) => updateWorkExperience(index, "position", value)}
              className="font-semibold"
              readOnly={readOnly}
            />
            <EditableText
              value={exp.yearRange}
              placeholder="Thời gian"
              onChange={(value) => updateWorkExperience(index, "yearRange", value)}
              className="text-sm text-slate-500"
              readOnly={readOnly}
            />
          </div>
          <EditableText
            value={exp.company}
            placeholder="Tên công ty"
            onChange={(value) => updateWorkExperience(index, "company", value)}
            className="italic text-sm text-slate-600"
            readOnly={readOnly}
          />
          <div className="mt-3 space-y-2">
            {(exp.responsibilities ?? []).map((resp, respIndex) => (
              <div key={`resp-${respIndex}`} className="flex items-start gap-2">
                <div className="mt-1 text-sm">•</div>
                <EditableText
                  value={resp}
                  placeholder="Mô tả công việc"
                  onChange={(value) => updateResponsibility(index, respIndex, value)}
                  className="flex-1 text-sm"
                  multiline
                  readOnly={readOnly}
                />
                {!readOnly && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6"
                    onClick={() => removeResponsibility(index, respIndex)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
            ))}
            {!readOnly && (
              <Button variant="outline" size="sm" onClick={() => addResponsibility(index)}>
                <Plus className="h-4 w-4 mr-2" /> Thêm trách nhiệm
              </Button>
            )}
          </div>
        </div>
      ))}
      {!readOnly && (
        <Button variant="secondary" size="sm" onClick={addWorkExperience}>
          <Plus className="h-4 w-4 mr-2" /> Thêm kinh nghiệm
        </Button>
      )}
    </div>
  )

  const renderAwards = (readOnly = false) => (
    <div className="space-y-4">
      {(cvData.awards ?? []).map((award, index) => (
        <div key={`award-${index}`} className="flex items-center gap-4">
          <EditableText
            value={award.awardName}
            placeholder="Tên giải thưởng"
            onChange={(value) => updateAwards(index, "awardName", value)}
            className="flex-1"
            readOnly={readOnly}
          />
          <EditableText
            value={award.year}
            placeholder="Năm"
            onChange={(value) => updateAwards(index, "year", value)}
            className="w-24 text-center"
            readOnly={readOnly}
          />
          {!readOnly && (
            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => removeAward(index)}>
              <Trash2 className="h-4 w-4" />
            </Button>
          )}
        </div>
      ))}
      {!readOnly && (
        <Button variant="secondary" size="sm" onClick={addAward}>
          <Plus className="h-4 w-4 mr-2" /> Thêm giải thưởng
        </Button>
      )}
    </div>
  )

  const renderCertificates = (readOnly = false) => (
    <div className="space-y-4">
      {(cvData.certificates ?? []).map((cert, index) => (
        <div key={`cert-${index}`} className="flex items-center gap-4">
          <EditableText
            value={cert.certificateName}
            placeholder="Tên chứng chỉ"
            onChange={(value) => updateCertificates(index, "certificateName", value)}
            className="flex-1"
            readOnly={readOnly}
          />
          <EditableText
            value={cert.year}
            placeholder="Năm"
            onChange={(value) => updateCertificates(index, "year", value)}
            className="w-24 text-center"
            readOnly={readOnly}
          />
          {!readOnly && (
            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => removeCertificate(index)}>
              <Trash2 className="h-4 w-4" />
            </Button>
          )}
        </div>
      ))}
      {!readOnly && (
        <Button variant="secondary" size="sm" onClick={addCertificate}>
          <Plus className="h-4 w-4 mr-2" /> Thêm chứng chỉ
        </Button>
      )}
    </div>
  )

  const renderCvLayout = (options?: { readOnly?: boolean; attachRef?: RefObject<HTMLDivElement | null> }) => {
    const readOnly = options?.readOnly ?? false

    return (
      <div
        ref={options?.attachRef}
        className="shadow-xl"
        style={{
          fontFamily: `${fonts.body}, sans-serif`,
          fontSize: fonts.size,
          color: palette.textDark,
        }}
      >
        <div
          className="grid"
          style={{
            gridTemplateColumns: "32% 68%",
            border: "1px solid #e2e8f0",
          }}
        >
          <aside
            className="p-6 text-white flex flex-col items-center"
            style={{ backgroundColor: palette.primary }}
          >
            <div className="flex flex-col items-center text-center">
              <div className="h-28 w-28 rounded-full overflow-hidden border-4 border-white/40">
                {cvData.photo ? (
                  <Image
                    src={cvData.photo as string}
                    alt="avatar"
                    width={112}
                    height={112}
                    unoptimized
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="h-full w-full flex items-center justify-center text-xs uppercase tracking-wide bg-white/10">
                    <EditableText
                      value={cvData.photo as string}
                      placeholder="Thêm ảnh"
                      onChange={(value) => updateField("photo", value)}
                      readOnly={readOnly}
                    />
                  </div>
                )}
              </div>
              <EditableText
                value={cvData.name as string}
                placeholder="Họ và tên"
                onChange={(value) => updateField("name", value)}
                className="text-2xl font-bold mt-4"
                readOnly={readOnly}
              />
              <EditableText
                value={cvData.title as string}
                placeholder="Chức danh"
                onChange={(value) => updateField("title", value)}
                className="text-base text-white/80"
                readOnly={readOnly}
              />
            </div>

            {orderedSidebarSections.map((sectionName) => {
              switch (sectionName) {
                case "Profile": {
                  const contacts = ["phone", "birth", "email", "facebook", "address"]
                  return (
                    <section key="profile" className="w-full mt-8">
                      <h3 className="text-sm font-semibold tracking-[0.2em] uppercase text-white/90">Liên hệ</h3>
                      <ul className="mt-3 space-y-2 text-sm">
                        {contacts.map((field) => (
                          <li key={field} className="flex gap-2">
                            <span className="opacity-70">•</span>
                            <EditableText
                              value={cvData[field] as string}
                              placeholder={fieldLabels[field] || field}
                              onChange={(value) => updateField(field, value)}
                              className="flex-1"
                              readOnly={readOnly}
                            />
                          </li>
                        ))}
                      </ul>
                    </section>
                  )
                }
                case "Education":
                  return (
                    <section key="education" className="w-full mt-8">
                      <h3 className="text-sm font-semibold tracking-[0.2em] uppercase text-white/90">Học vấn</h3>
                      <EditableText
                        value={cvData.school as string}
                        placeholder="Tên trường"
                        onChange={(value) => updateField("school", value)}
                        className="mt-4"
                        readOnly={readOnly}
                      />
                      <EditableText
                        value={cvData.major as string}
                        placeholder="Chuyên ngành"
                        onChange={(value) => updateField("major", value)}
                        className="text-sm text-white/80"
                        readOnly={readOnly}
                      />
                      <EditableText
                        value={(cvData.yearRange ?? cvData.year) as string}
                        placeholder="Thời gian"
                        onChange={(value) => updateField("yearRange", value)}
                        className="text-xs text-white/70"
                        readOnly={readOnly}
                      />
                      <EditableText
                        value={cvData.achievement as string}
                        placeholder="Thành tích nổi bật"
                        onChange={(value) => updateField("achievement", value)}
                        className="text-sm text-white/90 mt-2"
                        multiline
                        readOnly={readOnly}
                      />
                    </section>
                  )
                case "Skills":
                  return (
                    <section key="skills" className="w-full mt-8">
                      <h3 className="text-sm font-semibold tracking-[0.2em] uppercase text-white/90">Kỹ năng</h3>
                      {renderSkills(readOnly)}
                    </section>
                  )
                case "Hobbies":
                  return (
                    <section key="hobbies" className="w-full mt-8">
                      <h3 className="text-sm font-semibold tracking-[0.2em] uppercase text-white/90">Sở thích</h3>
                      <EditableText
                        value={cvData.hobbies as string}
                        placeholder="Thêm sở thích của bạn"
                        onChange={(value) => updateField("hobbies", value)}
                        className="mt-3 text-sm"
                        multiline
                        readOnly={readOnly}
                      />
                    </section>
                  )
                default:
                  return null
              }
            })}
          </aside>

          <main className="p-8" style={{ backgroundColor: palette.secondary }}>
            {orderedMainSections.map((sectionName) => {
              switch (sectionName) {
                case "Objective":
                  return (
                    <section key="objective" className="mb-8">
                      <h3 className="section-heading" style={{ fontFamily: `${fonts.heading}, sans-serif`, color: palette.primary }}>
                        Mục tiêu nghề nghiệp
                      </h3>
                      <EditableText
                        value={cvData.careerObjective as string}
                        placeholder="Mô tả mục tiêu nghề nghiệp"
                        onChange={(value) => updateField("careerObjective", value)}
                        className="mt-3 text-sm"
                        multiline
                        readOnly={readOnly}
                      />
                    </section>
                  )
                case "WorkExperience":
                  return (
                    <section key="experience" className="mb-8">
                      <h3 className="section-heading" style={{ fontFamily: `${fonts.heading}, sans-serif`, color: palette.primary }}>
                        Kinh nghiệm làm việc
                      </h3>
                      <div className="mt-3">{renderWorkExperience(readOnly)}</div>
                    </section>
                  )
                case "Awards":
                  return (
                    <section key="awards" className="mb-8">
                      <h3 className="section-heading" style={{ fontFamily: `${fonts.heading}, sans-serif`, color: palette.primary }}>
                        Giải thưởng
                      </h3>
                      <div className="mt-3">{renderAwards(readOnly)}</div>
                    </section>
                  )
                case "Certificates":
                  return (
                    <section key="certificates" className="mb-8">
                      <h3 className="section-heading" style={{ fontFamily: `${fonts.heading}, sans-serif`, color: palette.primary }}>
                        Chứng chỉ
                      </h3>
                      <div className="mt-3">{renderCertificates(readOnly)}</div>
                    </section>
                  )
                default:
                  return null
              }
            })}
          </main>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="sticky top-0 z-20 border-b bg-white/90 backdrop-blur">
        <div className="container mx-auto flex flex-wrap items-center gap-3 px-6 py-4">
          <Input
            className="w-64"
            placeholder="Tên CV"
            value={cvData.name ?? ""}
            onChange={(event) => updateField("name", event.target.value)}
          />
          <div className="flex flex-wrap items-center gap-3">
            <label className="text-xs text-slate-500">Màu chính</label>
            <input
              type="color"
              value={palette.primary}
              onChange={(event) => setCustomStyles((prev) => ({
                ...prev,
                colors: { ...prev.colors, primary: event.target.value },
              }))}
              className="h-9 w-10 cursor-pointer rounded border"
            />
            <label className="text-xs text-slate-500">Màu nền</label>
            <input
              type="color"
              value={palette.secondary}
              onChange={(event) => setCustomStyles((prev) => ({
                ...prev,
                colors: { ...prev.colors, secondary: event.target.value },
              }))}
              className="h-9 w-10 cursor-pointer rounded border"
            />
            <select
              className="h-9 rounded border px-2 text-sm"
              value={fonts.body}
              onChange={(event) => setCustomStyles((prev) => ({
                ...prev,
                fonts: { ...prev.fonts, body: event.target.value },
              }))}
            >
              {fontChoices.map((font) => (
                <option key={font}>{font}</option>
              ))}
            </select>
            <select
              className="h-9 rounded border px-2 text-sm"
              value={fonts.heading}
              onChange={(event) => setCustomStyles((prev) => ({
                ...prev,
                fonts: { ...prev.fonts, heading: event.target.value },
              }))}
            >
              {fontChoices.map((font) => (
                <option key={`heading-${font}`}>{font}</option>
              ))}
            </select>
            <select
              className="h-9 rounded border px-2 text-sm"
              value={fonts.size}
              onChange={(event) => setCustomStyles((prev) => ({
                ...prev,
                fonts: { ...prev.fonts, size: event.target.value },
              }))}
            >
              {fontSizes.map((size) => (
                <option key={size}>{size}</option>
              ))}
            </select>
          </div>
          <div className="ml-auto flex flex-wrap items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => setPreviewOpen(true)}>
              <Eye className="h-4 w-4 mr-2" /> Xem preview
            </Button>
            <Button variant="outline" size="sm" onClick={handleExportPDF}>
              <FileDown className="h-4 w-4 mr-2" /> Xuất PDF
            </Button>
            <Button size="sm" onClick={handleSave} disabled={saving}>
              <Save className="h-4 w-4 mr-2" /> {saving ? "Đang lưu..." : "Lưu CV"}
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto grid gap-6 px-6 py-8 lg:grid-cols-[260px_1fr]">
        <aside className="space-y-4">
          <div className="rounded-lg border bg-white p-4 shadow-sm">
            <h3 className="text-sm font-semibold text-slate-600">Thứ tự section</h3>
            <ul className="mt-3 space-y-2 text-sm">
              {sectionOrder.map((name, index) => (
                <li key={name} className="flex items-center justify-between rounded border px-2 py-1">
                  <span>{name}</span>
                  <div className="flex items-center gap-1">
                    <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => moveSection(index, -1)}>
                      <ArrowUp className="h-3 w-3" />
                    </Button>
                    <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => moveSection(index, 1)}>
                      <ArrowDown className="h-3 w-3" />
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        <div className="overflow-auto">
          {renderCvLayout({ attachRef: previewRef })}
        </div>
      </div>

      {previewOpen && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/60 p-4">
          <div className="max-h-[90vh] w-full max-w-5xl overflow-auto rounded-lg bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold">Preview CV</h2>
              <Button variant="ghost" onClick={() => setPreviewOpen(false)}>
                Đóng
              </Button>
            </div>
            <div className="flex justify-center">
              {renderCvLayout({ readOnly: true })}
            </div>
          </div>
        </div>
      )}

      <style jsx global>{`
        .editable {
          cursor: text;
          min-height: 1.25rem;
          outline: none;
        }
        .editable:empty:before {
          content: attr(data-placeholder);
          color: #94a3b8;
        }
        .section-heading {
          font-size: 1.1rem;
          font-weight: 600;
          border-bottom: 2px solid rgba(15, 23, 42, 0.1);
          padding-bottom: 0.25rem;
          letter-spacing: 0.05em;
          text-transform: uppercase;
        }
      `}</style>
    </div>
  )
}
