export interface TemplateSection {
  name: string
  fields: string[]
}

export interface TemplateStructure {
  layout: string
  sections: TemplateSection[]
}

export interface DesignConfig {
  fonts: {
    body: string
    heading: string
  }
  colors: {
    primary: string
    secondary: string
    textDark?: string
    textLight?: string
  }
  spacing: {
    margin: string
    padding: string
  }
}

export interface CVTemplate {
  id: number
  name: string
  category: string
  style: string
  thumbnailUrl: string
  previewUrl: string
  description: string
  templateStructure: TemplateStructure
  designConfig: DesignConfig
  componentPath: string
  htmlTemplate: string
  cssTemplate: string
  isPremium: boolean
  isActive: boolean
  usageCount: number
  rating: number | null
  pageCount: number
  supportsPhoto: boolean
  difficultyLevel: string
  recommendedFor: string
  tags: string
  createdBy: string | null
  createdAt: string
  updatedAt: string
}

export interface WorkExperience {
  position: string
  company: string
  yearRange: string
  responsibilities: string[]
}

export interface Award {
  awardName: string
  year: string
}

export interface Certificate {
  certificateName: string
  year: string
}

export interface CVFieldData {
  photo?: string
  name?: string
  title?: string
  summary?: string
  phone?: string
  birth?: string
  email?: string
  facebook?: string
  address?: string
  school?: string
  major?: string
  degree?: string
  year?: string
  yearRange?: string
  achievement?: string
  communication?: string
  teamwork?: string
  problemSolving?: string
  timeManagement?: string
  itSkill?: string
  language?: string
  hobbies?: string
  careerObjective?: string
  skillName?: string
  level?: string
  workExperience?: WorkExperience[]
  awards?: Award[]
  certificates?: Certificate[]
  [key: string]: unknown
}

export interface CustomStyles {
  fonts?: {
    body?: string
    heading?: string
    size?: string
  }
  colors?: {
    primary?: string
    secondary?: string
  }
}

export interface CVData {
  id?: number
  templateId: number
  name: string
  data: CVFieldData
  customStyles?: CustomStyles
  sectionOrder?: string[]
  createdAt?: string
  updatedAt?: string
}
