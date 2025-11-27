import apiClient from "@/lib/apiClient";
import type {
  CVSection,
  CVSectionReorderRequest,
  CVSectionsApiResponse,
} from "@/types/template-config";

export const cvService = {
  // Get all CVs for current user
  async getAllMyCVs() {
    return apiClient.get<{ result: unknown[] }>("/cvs")
  },

  // Get CV by ID
  async getCVById(id: number) {
    return apiClient.get<{ result: unknown }>(`/cvs/${id}`)
  },

  // Create new CV
  async createCV(cvData: unknown) {
    return apiClient.post<{ result: { id: number } }>("/cvs", cvData)
  },

  // Update CV
  async updateCV(id: number, cvData: unknown) {
    return apiClient.post(`/cvs/${id}`, cvData)
  },

  // Delete CV
  async deleteCV(id: number) {
    return apiClient.delete<{ result: { deleted: boolean } }>(`/cvs/${id}`)
  },

  // Duplicate CV
  async duplicateCV(id: number) {
    return apiClient.post<{ result: unknown }>(`/cvs/${id}/duplicate`)
  },

  // Export CV to PDF
  async exportPDF(id: number) {
    return apiClient.post<Blob>(`/cvs/${id}/export/pdf`, {})
  },

  // Get CV sections
  async getSections(cvId: number) {
    return apiClient.get<CVSectionsApiResponse>(`/cvs/sections/${cvId}`)
  },

  // Reorder CV sections
  async reorderSections(cvId: number, sections: CVSectionReorderRequest[]) {
    return apiClient.put<CVSectionsApiResponse>(`/cvs/sections/reorder/${cvId}`, sections)
  },

  // Update a section
  async updateSection(sectionId: number, section: CVSection) {
    return apiClient.put<{ result: CVSection }>(`/cvs/sections/${sectionId}`, section)
  },

  // Create a new section
  async createSection(cvId: number, section: CVSection) {
    return apiClient.post<{ result: CVSection }>(`/cvs/sections/${cvId}`, section)
  },

  // Delete a section
  async deleteSection(sectionId: number) {
    return apiClient.delete<{ result: boolean }>(`/cvs/sections/${sectionId}`)
  },
}

export default cvService
