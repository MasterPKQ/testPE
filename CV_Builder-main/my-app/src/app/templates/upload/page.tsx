"use client"

import { type ChangeEvent, type FormEvent, useMemo, useState } from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import apiClient from "@/lib/apiClient"
import type { DesignConfig, TemplateSection } from "@/types/cv"
import { toast } from "sonner"
import { Plus, Trash2 } from "lucide-react"

const layoutOptions = [
	{ value: "split-2-1", label: "2 cột (Sidebar trái)" },
	{ value: "split-1-2", label: "2 cột (Sidebar phải)" },
	{ value: "single-column", label: "1 cột" },
]

const categoryOptions = [
	{ value: "general", label: "Chung" },
	{ value: "developer", label: "Developer" },
	{ value: "designer", label: "Designer" },
	{ value: "marketing", label: "Marketing" },
	{ value: "finance", label: "Tài chính" },
]

const styleOptions = [
	{ value: "modern", label: "Hiện đại" },
	{ value: "professional", label: "Chuyên nghiệp" },
	{ value: "minimal", label: "Tối giản" },
	{ value: "creative", label: "Sáng tạo" },
	{ value: "classic", label: "Cổ điển" },
]

const difficultyOptions = [
	{ value: "beginner", label: "Mới bắt đầu" },
	{ value: "intermediate", label: "Trung cấp" },
	{ value: "expert", label: "Nâng cao" },
]

const defaultSections: TemplateSection[] = [
	{ name: "Profile", fields: ["photo", "name", "title", "summary", "phone", "email", "address"] },
	{ name: "Objective", fields: ["careerObjective"] },
	{ name: "WorkExperience", fields: ["position", "company", "yearRange", "responsibilities"] },
	{ name: "Education", fields: ["school", "major", "yearRange", "achievement"] },
	{ name: "Skills", fields: ["communication", "teamwork", "problemSolving", "timeManagement"] },
]

const defaultDesignConfig: DesignConfig = {
	fonts: {
		body: "Inter",
		heading: "Playfair Display",
	},
	colors: {
		primary: "#2563eb",
		secondary: "#f8fafc",
		textDark: "#0f172a",
		textLight: "#475569",
	},
	spacing: {
		margin: "24px",
		padding: "32px",
	},
}

const initialFormState = {
	name: "",
	category: categoryOptions[0].value,
	style: styleOptions[0].value,
	description: "",
	tags: "",
	difficultyLevel: difficultyOptions[1].value,
	recommendedFor: "",
	layout: layoutOptions[0].value,
	componentPath: "",
	htmlTemplate: "",
	cssTemplate: "",
	previewUrl: "",
	isPremium: false,
	supportsPhoto: true,
}

type UploadFormState = typeof initialFormState

export default function UploadTemplatePage() {
	const router = useRouter()
	const [form, setForm] = useState<UploadFormState>(initialFormState)
	const [sections, setSections] = useState<TemplateSection[]>(defaultSections)
	const [designConfig, setDesignConfig] = useState<DesignConfig>(defaultDesignConfig)
	const [thumbnailDataUrl, setThumbnailDataUrl] = useState<string>("")
	const [submitting, setSubmitting] = useState(false)

	const templateStructure = useMemo(
		() => ({
			layout: form.layout,
			sections,
		}),
		[form.layout, sections]
	)

	const payloadPreview = useMemo(
		() =>
			JSON.stringify(
				{
					name: form.name,
					category: form.category,
					style: form.style,
					description: form.description,
					tags: form.tags,
					difficultyLevel: form.difficultyLevel,
					recommendedFor: form.recommendedFor,
					templateStructure,
					designConfig,
					componentPath: form.componentPath,
					htmlTemplate: form.htmlTemplate,
					cssTemplate: form.cssTemplate,
					previewUrl: form.previewUrl || thumbnailDataUrl,
					thumbnailUrl: thumbnailDataUrl,
					isPremium: form.isPremium,
					supportsPhoto: form.supportsPhoto,
				},
				null,
				2
			),
		[designConfig, form, templateStructure, thumbnailDataUrl]
	)

	const updateForm = <K extends keyof UploadFormState>(key: K, value: UploadFormState[K]) => {
		setForm((prev) => ({ ...prev, [key]: value }))
	}

	const handleThumbnailChange = (event: ChangeEvent<HTMLInputElement>) => {
		const file = event.target.files?.[0]
		if (!file) return

		const reader = new FileReader()
		reader.onload = () => setThumbnailDataUrl(reader.result as string)
		reader.readAsDataURL(file)
	}

	const updateSectionName = (index: number, value: string) => {
		setSections((prev) => prev.map((section, idx) => (idx === index ? { ...section, name: value } : section)))
	}

	const addSection = () => {
		setSections((prev) => [...prev, { name: `Section ${prev.length + 1}`, fields: ["field"] }])
	}

	const removeSection = (index: number) => {
		setSections((prev) => prev.filter((_, idx) => idx !== index))
	}

	const updateField = (sectionIndex: number, fieldIndex: number, value: string) => {
		setSections((prev) =>
			prev.map((section, idx) => {
				if (idx !== sectionIndex) return section
				const fields = section.fields.map((field, current) => (current === fieldIndex ? value : field))
				return { ...section, fields }
			})
		)
	}

	const addField = (sectionIndex: number) => {
		setSections((prev) =>
			prev.map((section, idx) => {
				if (idx !== sectionIndex) return section
				return { ...section, fields: [...section.fields, "field"] }
			})
		)
	}

	const removeField = (sectionIndex: number, fieldIndex: number) => {
		setSections((prev) =>
			prev.map((section, idx) => {
				if (idx !== sectionIndex) return section
				const fields = section.fields.filter((_, current) => current !== fieldIndex)
				return { ...section, fields: fields.length ? fields : ["field"] }
			})
		)
	}

	const handleDesignChange = (path: string, value: string) => {
		setDesignConfig((prev) => {
			const next = { ...prev }
			const [namespace, key] = path.split(".")
			if (namespace === "fonts") {
				next.fonts = { ...next.fonts, [key]: value }
			} else if (namespace === "colors") {
				next.colors = { ...next.colors, [key]: value }
			} else if (namespace === "spacing") {
				next.spacing = { ...next.spacing, [key]: value }
			}
			return next
		})
	}

	const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault()
		if (!form.name.trim()) {
			toast.error("Vui lòng nhập tên template")
			return
		}

		const payload = {
			name: form.name.trim(),
			category: form.category,
			style: form.style,
			description: form.description,
			tags: form.tags,
			difficultyLevel: form.difficultyLevel,
			recommendedFor: form.recommendedFor,
			templateStructure,
			designConfig,
			componentPath: form.componentPath || "/src/components/templates/cv-template",
			htmlTemplate: form.htmlTemplate,
			cssTemplate: form.cssTemplate,
			previewUrl: form.previewUrl || thumbnailDataUrl,
			thumbnailUrl: thumbnailDataUrl,
			isPremium: form.isPremium,
			supportsPhoto: form.supportsPhoto,
		}

		setSubmitting(true)
		try {
			const response = await apiClient.post<{ id?: number; template?: { id: number } }>("/templates", payload)
			toast.success("Tải lên template thành công")
			const newId = response?.id ?? response?.template?.id
			if (newId) {
				router.push(`/templates/${newId}/edit`)
			}
		} catch (error) {
			console.error(error)
			toast.error("Không thể tải lên template. Vui lòng thử lại")
		} finally {
			setSubmitting(false)
		}
	}

	return (
		<div className="min-h-screen bg-slate-50 py-10">
			<div className="container mx-auto max-w-6xl space-y-8 px-6">
				<div>
					<h1 className="text-3xl font-bold text-slate-900">Tải lên template CV mới</h1>
					<p className="mt-2 text-sm text-slate-500">
						Nhập thông tin metadata, cấu trúc section và cấu hình thiết kế để bổ sung template vào thư viện.
					</p>
				</div>

				<form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-[2fr_1fr]">
					<div className="space-y-8">
						<section className="rounded-2xl border bg-white p-6 shadow-sm">
							<h2 className="text-lg font-semibold text-slate-800">Thông tin chung</h2>
							<div className="mt-4 grid gap-4 md:grid-cols-2">
								<div>
									<Label htmlFor="name">Tên template</Label>
									<Input id="name" value={form.name} onChange={(event) => updateForm("name", event.target.value)} placeholder="Ví dụ: Blue Aurora" />
								</div>
								<div>
									<Label htmlFor="category">Danh mục</Label>
									<select
										id="category"
										className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
										value={form.category}
										onChange={(event) => updateForm("category", event.target.value)}
									>
										{categoryOptions.map((option) => (
											<option key={option.value} value={option.value}>
												{option.label}
											</option>
										))}
									</select>
								</div>
								<div>
									<Label htmlFor="style">Phong cách</Label>
									<select
										id="style"
										className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
										value={form.style}
										onChange={(event) => updateForm("style", event.target.value)}
									>
										{styleOptions.map((option) => (
											<option key={option.value} value={option.value}>
												{option.label}
											</option>
										))}
									</select>
								</div>
								<div>
									<Label htmlFor="difficulty">Độ phức tạp</Label>
									<select
										id="difficulty"
										className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
										value={form.difficultyLevel}
										onChange={(event) => updateForm("difficultyLevel", event.target.value)}
									>
										{difficultyOptions.map((option) => (
											<option key={option.value} value={option.value}>
												{option.label}
											</option>
										))}
									</select>
								</div>
								<div>
									<Label htmlFor="layout">Bố cục</Label>
									<select
										id="layout"
										className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
										value={form.layout}
										onChange={(event) => updateForm("layout", event.target.value)}
									>
										{layoutOptions.map((option) => (
											<option key={option.value} value={option.value}>
												{option.label}
											</option>
										))}
									</select>
								</div>
								<div>
									<Label htmlFor="tags">Tags (phân tách bởi dấu phẩy)</Label>
									<Input id="tags" value={form.tags} onChange={(event) => updateForm("tags", event.target.value)} placeholder="creative, ats, 2025" />
								</div>
							</div>

							<div className="mt-4">
								<Label htmlFor="recommendedFor">Đề xuất cho vị trí</Label>
								<Input
									id="recommendedFor"
									value={form.recommendedFor}
									onChange={(event) => updateForm("recommendedFor", event.target.value)}
									placeholder="Ví dụ: Product Designer, Frontend Engineer"
								/>
							</div>

							<div className="mt-4">
								<Label htmlFor="description">Mô tả ngắn</Label>
								<textarea
									id="description"
									className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
									rows={3}
									value={form.description}
									onChange={(event) => updateForm("description", event.target.value)}
								/>
							</div>

							<div className="mt-4 flex flex-wrap gap-6 text-sm">
								<label className="flex items-center gap-2">
									<input
										type="checkbox"
										className="h-4 w-4 rounded border-slate-300"
										checked={form.isPremium}
										onChange={(event) => updateForm("isPremium", event.target.checked)}
									/>
									Mẫu cao cấp
								</label>
								<label className="flex items-center gap-2">
									<input
										type="checkbox"
										className="h-4 w-4 rounded border-slate-300"
										checked={form.supportsPhoto}
										onChange={(event) => updateForm("supportsPhoto", event.target.checked)}
									/>
									Hỗ trợ ảnh đại diện
								</label>
							</div>
						</section>

						<section className="rounded-2xl border bg-white p-6 shadow-sm">
							<h2 className="text-lg font-semibold text-slate-800">Cấu hình nội dung & assets</h2>
							<div className="mt-4 grid gap-4 md:grid-cols-2">
								<div>
									<Label htmlFor="componentPath">Component path</Label>
									<Input
										id="componentPath"
										value={form.componentPath}
										onChange={(event) => updateForm("componentPath", event.target.value)}
										placeholder="src/components/templates/blue-aurora"
									/>
								</div>
								<div>
									<Label htmlFor="previewUrl">Preview URL (nếu có)</Label>
									<Input id="previewUrl" value={form.previewUrl} onChange={(event) => updateForm("previewUrl", event.target.value)} placeholder="https://..." />
								</div>
							</div>

							<div className="mt-4 grid gap-4 md:grid-cols-2">
								<div>
									<Label>Thumbnail</Label>
									<Input type="file" accept="image/*" onChange={handleThumbnailChange} />
								</div>
								{thumbnailDataUrl && (
									<div className="flex items-end">
										<Image
											src={thumbnailDataUrl}
											alt="Thumbnail preview"
											width={320}
											height={180}
											unoptimized
											className="h-32 w-full rounded-md object-cover shadow"
										/>
									</div>
								)}
							</div>

							<div className="mt-4">
								<Label htmlFor="htmlTemplate">HTML Template</Label>
								<textarea
									id="htmlTemplate"
									className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 text-sm font-mono"
									rows={5}
									value={form.htmlTemplate}
									onChange={(event) => updateForm("htmlTemplate", event.target.value)}
									placeholder="<section>...</section>"
								/>
							</div>

							<div className="mt-4">
								<Label htmlFor="cssTemplate">CSS Template</Label>
								<textarea
									id="cssTemplate"
									className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 text-sm font-mono"
									rows={4}
									value={form.cssTemplate}
									onChange={(event) => updateForm("cssTemplate", event.target.value)}
									placeholder=".cv-wrapper { ... }"
								/>
							</div>
						</section>

						<section className="rounded-2xl border bg-white p-6 shadow-sm">
							<div className="flex items-center justify-between">
								<h2 className="text-lg font-semibold text-slate-800">Section builder</h2>
								<Button type="button" variant="outline" size="sm" onClick={addSection}>
									<Plus className="mr-2 h-4 w-4" /> Thêm section
								</Button>
							</div>
							<div className="mt-4 space-y-6">
								{sections.map((section, index) => (
									<div key={`${section.name}-${index}`} className="rounded-xl border border-slate-200 p-4">
										<div className="flex items-center gap-3">
											<Input value={section.name} onChange={(event) => updateSectionName(index, event.target.value)} className="flex-1" />
											<Button type="button" variant="ghost" size="icon" onClick={() => removeSection(index)}>
												<Trash2 className="h-4 w-4" />
											</Button>
										</div>
										<div className="mt-3 space-y-2">
											{section.fields.map((field, fieldIndex) => (
												<div key={`${field}-${fieldIndex}`} className="flex items-center gap-2">
													<Input
														value={field}
														onChange={(event) => updateField(index, fieldIndex, event.target.value)}
														className="flex-1"
													/>
													<Button type="button" variant="ghost" size="icon" onClick={() => removeField(index, fieldIndex)}>
														<Trash2 className="h-4 w-4" />
													</Button>
												</div>
											))}
										</div>
										<Button type="button" variant="outline" size="sm" className="mt-3" onClick={() => addField(index)}>
											<Plus className="mr-2 h-4 w-4" /> Thêm field
										</Button>
									</div>
								))}
							</div>
						</section>

						<section className="rounded-2xl border bg-white p-6 shadow-sm">
							<h2 className="text-lg font-semibold text-slate-800">Thiết kế và style</h2>
							<div className="mt-4 grid gap-4 md:grid-cols-2">
								<div>
									<Label>Màu chủ đạo</Label>
									<input
										type="color"
										className="mt-1 h-10 w-full cursor-pointer rounded-md border"
										value={designConfig.colors.primary}
										onChange={(event) => handleDesignChange("colors.primary", event.target.value)}
									/>
								</div>
								<div>
									<Label>Nền chính</Label>
									<input
										type="color"
										className="mt-1 h-10 w-full cursor-pointer rounded-md border"
										value={designConfig.colors.secondary}
										onChange={(event) => handleDesignChange("colors.secondary", event.target.value)}
									/>
								</div>
								<div>
									<Label>Font body</Label>
									<Input value={designConfig.fonts.body} onChange={(event) => handleDesignChange("fonts.body", event.target.value)} />
								</div>
								<div>
									<Label>Font heading</Label>
									<Input value={designConfig.fonts.heading} onChange={(event) => handleDesignChange("fonts.heading", event.target.value)} />
								</div>
								<div>
									<Label>Margin</Label>
									<Input value={designConfig.spacing.margin} onChange={(event) => handleDesignChange("spacing.margin", event.target.value)} />
								</div>
								<div>
									<Label>Padding</Label>
									<Input value={designConfig.spacing.padding} onChange={(event) => handleDesignChange("spacing.padding", event.target.value)} />
								</div>
							</div>
						</section>

						<div className="flex justify-end">
							<Button type="submit" className="px-8" disabled={submitting}>
								{submitting ? "Đang tải lên..." : "Tải template"}
							</Button>
						</div>
					</div>

					<aside className="space-y-6">
						<div className="rounded-2xl border bg-white p-5 shadow-sm">
							<h3 className="text-sm font-semibold text-slate-700">Xem trước payload</h3>
							<pre className="mt-3 max-h-[520px] overflow-auto rounded-lg bg-slate-900/95 p-4 text-xs text-slate-100">
								{payloadPreview}
							</pre>
						</div>
					</aside>
				</form>
			</div>
		</div>
	)
}

