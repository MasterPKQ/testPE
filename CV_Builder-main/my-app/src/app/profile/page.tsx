"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { toast } from "sonner"
import { Trash2, Plus } from "lucide-react"
import { useAppContext } from "@/app/app-provider"
import { apiClient } from "@/lib/apiClient"

interface MediaProfile {
  platform: string
  handle: string
}

interface Location {
  city: string
  country: string
}

interface Duration {
  start: string
  end: string
}

interface Education {
  institution: string
  qualification: string
  location: Location
  courses: string[]
  duration: Duration
  description: string[]
}

interface Experience {
  location: Location
  title: string
  company: string
  duration: Duration
  description: string[]
  skills: string[]
}

interface Project {
  title: string
  duration: Duration
  description: string[]
  skills: string[]
}

interface OtherSkill {
  name: string
  type: string
}

interface ProfileData {
  name: string
  contactInfo: {
    address: Location
    mediaProfiles: MediaProfile[]
  }
  educations: Education[]
  experiences: Experience[]
  projects: Project[]
  extraCurriculars: unknown[]
  otherSkills: OtherSkill[]
  otherAwards: unknown[]
  hobbies: string[]
}

export default function Profile() {
  const { token } = useAppContext()
  const [profile, setProfile] = useState<ProfileData | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const getDefaultProfile = (): ProfileData => ({
    name: "",
    contactInfo: {
      address: { city: "", country: "" },
      mediaProfiles: [],
    },
    educations: [],
    experiences: [],
    projects: [],
    extraCurriculars: [],
    otherSkills: [],
    otherAwards: [],
    hobbies: [],
  })

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const data = await apiClient.get<{ result: ProfileData; code: number; message: string }>('/profile')
        setProfile(data.result || getDefaultProfile())
      } catch (error) {
        console.error('Failed to fetch profile:', error)
        setProfile(getDefaultProfile())
      } finally {
        setLoading(false)
      }
    }

    if (token) {
      fetchProfile()
    } else {
      setProfile(getDefaultProfile())
      setLoading(false)
    }
  }, [token])

  const handleSave = async () => {
    if (!profile) return

    setSaving(true)
    try {
      await apiClient.patch<{ code: number; message: string }>('/profile', profile)
      toast.success('Lưu profile thành công!')
    } catch (error) {
      console.error('Failed to save profile:', error)
      toast.error('Đã xảy ra lỗi khi lưu')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="container mx-auto py-10">
        <div className="text-center">Đang tải...</div>
      </div>
    )
  }

  if (!profile) return null

  return (
    <div className="container mx-auto py-10 max-w-4xl">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Chỉnh sửa Profile</h1>
        <Button onClick={handleSave} disabled={saving}>
          {saving ? "Đang lưu..." : "Lưu thay đổi"}
        </Button>
      </div>

      {/* Basic Info */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Thông tin cơ bản</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="name">Họ và tên</Label>
            <Input
              id="name"
              value={profile.name || ""}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="city">Thành phố</Label>
              <Input
                id="city"
                value={profile.contactInfo?.address?.city || ""}
                onChange={(e) => setProfile({
                  ...profile,
                  contactInfo: {
                    ...profile.contactInfo,
                    address: { ...(profile.contactInfo?.address || { city: "", country: "" }), city: e.target.value }
                  }
                })}
              />
            </div>
            <div>
              <Label htmlFor="country">Quốc gia</Label>
              <Input
                id="country"
                value={profile.contactInfo?.address?.country || ""}
                onChange={(e) => setProfile({
                  ...profile,
                  contactInfo: {
                    ...profile.contactInfo,
                    address: { ...(profile.contactInfo?.address || { city: "", country: "" }), country: e.target.value }
                  }
                })}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Contact Info */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Thông tin liên hệ</CardTitle>
          <CardDescription>Email, điện thoại, social media</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {profile.contactInfo?.mediaProfiles?.map((media, index) => (
            <div key={index} className="flex gap-4 items-end">
              <div className="flex-1">
                <Label>Nền tảng</Label>
                <Input
                  value={media.platform || ""}
                  onChange={(e) => {
                    const newProfiles = [...profile.contactInfo.mediaProfiles]
                    newProfiles[index].platform = e.target.value
                    setProfile({
                      ...profile,
                      contactInfo: { ...profile.contactInfo, mediaProfiles: newProfiles }
                    })
                  }}
                  placeholder="Email, Phone, LinkedIn, GitHub..."
                />
              </div>
              <div className="flex-1">
                <Label>Liên kết/Giá trị</Label>
                <Input
                  value={media.handle || ""}
                  onChange={(e) => {
                    const newProfiles = [...profile.contactInfo.mediaProfiles]
                    newProfiles[index].handle = e.target.value
                    setProfile({
                      ...profile,
                      contactInfo: { ...profile.contactInfo, mediaProfiles: newProfiles }
                    })
                  }}
                  placeholder="your@email.com, +84..."
                />
              </div>
              <Button
                variant="destructive"
                size="icon"
                onClick={() => {
                  const newProfiles = profile.contactInfo.mediaProfiles.filter((_, i) => i !== index)
                  setProfile({
                    ...profile,
                    contactInfo: { ...profile.contactInfo, mediaProfiles: newProfiles }
                  })
                }}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
          <Button
            variant="outline"
            onClick={() => {
              setProfile({
                ...profile,
                contactInfo: {
                  ...profile.contactInfo,
                  mediaProfiles: [...(profile.contactInfo?.mediaProfiles || []), { platform: "", handle: "" }]
                }
              })
            }}
          >
            <Plus className="h-4 w-4 mr-2" /> Thêm liên hệ
          </Button>
        </CardContent>
      </Card>

      {/* Education */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Học vấn</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {profile.educations?.map((edu, index) => (
            <div key={index} className="border p-4 rounded-lg space-y-4">
              <div className="flex justify-between">
                <h4 className="font-semibold">Học vấn #{index + 1}</h4>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => {
                    setProfile({
                      ...profile,
                      educations: profile.educations.filter((_, i) => i !== index)
                    })
                  }}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Trường</Label>
                  <Input
                    value={edu.institution || ""}
                    onChange={(e) => {
                      const newEdu = [...profile.educations]
                      newEdu[index].institution = e.target.value
                      setProfile({ ...profile, educations: newEdu })
                    }}
                  />
                </div>
                <div>
                  <Label>Bằng cấp</Label>
                  <Input
                    value={edu.qualification || ""}
                    onChange={(e) => {
                      const newEdu = [...profile.educations]
                      newEdu[index].qualification = e.target.value
                      setProfile({ ...profile, educations: newEdu })
                    }}
                  />
                </div>
                <div>
                  <Label>Thành phố</Label>
                  <Input
                    value={edu.location?.city || ""}
                    onChange={(e) => {
                      const newEdu = [...profile.educations]
                      newEdu[index].location.city = e.target.value
                      setProfile({ ...profile, educations: newEdu })
                    }}
                  />
                </div>
                <div>
                  <Label>Quốc gia</Label>
                  <Input
                    value={edu.location?.country || ""}
                    onChange={(e) => {
                      const newEdu = [...profile.educations]
                      newEdu[index].location.country = e.target.value
                      setProfile({ ...profile, educations: newEdu })
                    }}
                  />
                </div>
                <div>
                  <Label>Ngày bắt đầu</Label>
                  <Input
                    type="date"
                    value={edu.duration?.start || ""}
                    onChange={(e) => {
                      const newEdu = [...profile.educations]
                      newEdu[index].duration.start = e.target.value
                      setProfile({ ...profile, educations: newEdu })
                    }}
                  />
                </div>
                <div>
                  <Label>Ngày kết thúc</Label>
                  <Input
                    type="date"
                    value={edu.duration?.end || ""}
                    onChange={(e) => {
                      const newEdu = [...profile.educations]
                      newEdu[index].duration.end = e.target.value
                      setProfile({ ...profile, educations: newEdu })
                    }}
                  />
                </div>
              </div>
              <div>
                <Label>Mô tả (mỗi dòng một mục)</Label>
                <textarea
                  className="w-full min-h-[100px] p-2 border rounded-md"
                  value={edu.description?.join('\n') || ""}
                  onChange={(e) => {
                    const newEdu = [...profile.educations]
                    newEdu[index].description = e.target.value.split('\n')
                    setProfile({ ...profile, educations: newEdu })
                  }}
                />
              </div>
            </div>
          ))}
          <Button
            variant="outline"
            onClick={() => {
              setProfile({
                ...profile,
                educations: [...profile.educations, {
                  institution: "",
                  qualification: "",
                  location: { city: "", country: "" },
                  courses: [],
                  duration: { start: "", end: "" },
                  description: []
                }]
              })
            }}
          >
            <Plus className="h-4 w-4 mr-2" /> Thêm học vấn
          </Button>
        </CardContent>
      </Card>

      {/* Experience */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Kinh nghiệm làm việc</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {profile.experiences.map((exp, index) => (
            <div key={index} className="border p-4 rounded-lg space-y-4">
              <div className="flex justify-between">
                <h4 className="font-semibold">Kinh nghiệm #{index + 1}</h4>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => {
                    setProfile({
                      ...profile,
                      experiences: profile.experiences.filter((_, i) => i !== index)
                    })
                  }}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Chức vụ</Label>
                  <Input
                    value={exp.title || ""}
                    onChange={(e) => {
                      const newExp = [...profile.experiences]
                      newExp[index].title = e.target.value
                      setProfile({ ...profile, experiences: newExp })
                    }}
                  />
                </div>
                <div>
                  <Label>Công ty</Label>
                  <Input
                    value={exp.company || ""}
                    onChange={(e) => {
                      const newExp = [...profile.experiences]
                      newExp[index].company = e.target.value
                      setProfile({ ...profile, experiences: newExp })
                    }}
                  />
                </div>
                <div>
                  <Label>Thành phố</Label>
                  <Input
                    value={exp.location?.city || ""}
                    onChange={(e) => {
                      const newExp = [...profile.experiences]
                      newExp[index].location.city = e.target.value
                      setProfile({ ...profile, experiences: newExp })
                    }}
                  />
                </div>
                <div>
                  <Label>Quốc gia</Label>
                  <Input
                    value={exp.location?.country || ""}
                    onChange={(e) => {
                      const newExp = [...profile.experiences]
                      newExp[index].location.country = e.target.value
                      setProfile({ ...profile, experiences: newExp })
                    }}
                  />
                </div>
                <div>
                  <Label>Ngày bắt đầu</Label>
                  <Input
                    type="date"
                    value={exp.duration?.start || ""}
                    onChange={(e) => {
                      const newExp = [...profile.experiences]
                      newExp[index].duration.start = e.target.value
                      setProfile({ ...profile, experiences: newExp })
                    }}
                  />
                </div>
                <div>
                  <Label>Ngày kết thúc</Label>
                  <Input
                    type="date"
                    value={exp.duration?.end || ""}
                    onChange={(e) => {
                      const newExp = [...profile.experiences]
                      newExp[index].duration.end = e.target.value
                      setProfile({ ...profile, experiences: newExp })
                    }}
                  />
                </div>
              </div>
              <div>
                <Label>Mô tả công việc (mỗi dòng một mục)</Label>
                <textarea
                  className="w-full min-h-[100px] p-2 border rounded-md"
                  value={exp.description?.join('\n') || ""}
                  onChange={(e) => {
                    const newExp = [...profile.experiences]
                    newExp[index].description = e.target.value.split('\n')
                    setProfile({ ...profile, experiences: newExp })
                  }}
                />
              </div>
            </div>
          ))}
          <Button
            variant="outline"
            onClick={() => {
              setProfile({
                ...profile,
                experiences: [...profile.experiences, {
                  location: { city: "", country: "" },
                  title: "",
                  company: "",
                  duration: { start: "", end: "" },
                  description: [],
                  skills: []
                }]
              })
            }}
          >
            <Plus className="h-4 w-4 mr-2" /> Thêm kinh nghiệm
          </Button>
        </CardContent>
      </Card>

      {/* Projects */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Dự án</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {profile.projects.map((proj, index) => (
            <div key={index} className="border p-4 rounded-lg space-y-4">
              <div className="flex justify-between">
                <h4 className="font-semibold">Dự án #{index + 1}</h4>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => {
                    setProfile({
                      ...profile,
                      projects: profile.projects.filter((_, i) => i !== index)
                    })
                  }}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
              <div>
                <Label>Tên dự án</Label>
                <Input
                  value={proj.title || ""}
                  onChange={(e) => {
                    const newProj = [...profile.projects]
                    newProj[index].title = e.target.value
                    setProfile({ ...profile, projects: newProj })
                  }}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Ngày bắt đầu</Label>
                  <Input
                    type="date"
                    value={proj.duration?.start || ""}
                    onChange={(e) => {
                      const newProj = [...profile.projects]
                      newProj[index].duration.start = e.target.value
                      setProfile({ ...profile, projects: newProj })
                    }}
                  />
                </div>
                <div>
                  <Label>Ngày kết thúc</Label>
                  <Input
                    type="date"
                    value={proj.duration?.end || ""}
                    onChange={(e) => {
                      const newProj = [...profile.projects]
                      newProj[index].duration.end = e.target.value
                      setProfile({ ...profile, projects: newProj })
                    }}
                  />
                </div>
              </div>
              <div>
                <Label>Mô tả dự án (mỗi dòng một mục)</Label>
                <textarea
                  className="w-full min-h-[100px] p-2 border rounded-md"
                  value={proj.description?.join('\n') || ""}
                  onChange={(e) => {
                    const newProj = [...profile.projects]
                    newProj[index].description = e.target.value.split('\n')
                    setProfile({ ...profile, projects: newProj })
                  }}
                />
              </div>
            </div>
          ))}
          <Button
            variant="outline"
            onClick={() => {
              setProfile({
                ...profile,
                projects: [...profile.projects, {
                  title: "",
                  duration: { start: "", end: "" },
                  description: [],
                  skills: []
                }]
              })
            }}
          >
            <Plus className="h-4 w-4 mr-2" /> Thêm dự án
          </Button>
        </CardContent>
      </Card>

      {/* Skills */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Kỹ năng khác</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {profile.otherSkills.map((skill, index) => (
            <div key={index} className="flex gap-4 items-end">
              <div className="flex-1">
                <Label>Tên kỹ năng</Label>
                <Input
                  value={skill.name || ""}
                  onChange={(e) => {
                    const newSkills = [...profile.otherSkills]
                    newSkills[index].name = e.target.value
                    setProfile({ ...profile, otherSkills: newSkills })
                  }}
                />
              </div>
              <div className="flex-1">
                <Label>Loại</Label>
                <Input
                  value={skill.type || ""}
                  onChange={(e) => {
                    const newSkills = [...profile.otherSkills]
                    newSkills[index].type = e.target.value
                    setProfile({ ...profile, otherSkills: newSkills })
                  }}
                  placeholder="Programming Languages, Tools..."
                />
              </div>
              <Button
                variant="destructive"
                size="icon"
                onClick={() => {
                  setProfile({
                    ...profile,
                    otherSkills: profile.otherSkills.filter((_, i) => i !== index)
                  })
                }}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
          <Button
            variant="outline"
            onClick={() => {
              setProfile({
                ...profile,
                otherSkills: [...profile.otherSkills, { name: "", type: "" }]
              })
            }}
          >
            <Plus className="h-4 w-4 mr-2" /> Thêm kỹ năng
          </Button>
        </CardContent>
      </Card>

      {/* Hobbies */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Sở thích</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {profile.hobbies.map((hobby, index) => (
            <div key={index} className="flex gap-4 items-end">
              <div className="flex-1">
                <Input
                  value={hobby}
                  onChange={(e) => {
                    const newHobbies = [...profile.hobbies]
                    newHobbies[index] = e.target.value
                    setProfile({ ...profile, hobbies: newHobbies })
                  }}
                  placeholder="Sở thích"
                />
              </div>
              <Button
                variant="destructive"
                size="icon"
                onClick={() => {
                  setProfile({
                    ...profile,
                    hobbies: profile.hobbies.filter((_, i) => i !== index)
                  })
                }}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
          <Button
            variant="outline"
            onClick={() => {
              setProfile({
                ...profile,
                hobbies: [...profile.hobbies, ""]
              })
            }}
          >
            <Plus className="h-4 w-4 mr-2" /> Thêm sở thích
          </Button>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button onClick={handleSave} disabled={saving} size="lg">
          {saving ? "Đang lưu..." : "Lưu tất cả thay đổi"}
        </Button>
      </div>
    </div>
  )
}
