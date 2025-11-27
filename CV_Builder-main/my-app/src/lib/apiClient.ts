// API Client sử dụng Fetch API thông qua Next.js API Routes
class ApiClient {
  private baseURL: string;

  constructor() {
    // Sử dụng API route của Next.js thay vì gọi trực tiếp backend
    this.baseURL = "/api";
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseURL}${endpoint}`;

    const config: RequestInit = {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
      credentials: "include", // Tự động gửi cookies
    };

    try {
      const response = await fetch(url, config);

      // Kiểm tra response status
      if (!response.ok) {
        const error = await response.json().catch(() => ({
          message: response.statusText,
        }));
        console.error(
          `🚨 API Error: ${response.status}`,
          error
        );
        throw new Error(error.message || `HTTP ${response.status}`);
      }

      // Parse JSON response
      const data = await response.json();
      return data as T;
    } catch (error) {
      if (error instanceof TypeError) {
        console.error("🚨 Network error:", error.message);
      } else {
        console.error("🚨 Request error:", error);
      }
      throw error;
    }
  }

  // GET request
  async get<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, {
      method: "GET",
    });
  }

  // POST request
  async post<T>(endpoint: string, data?: unknown): Promise<T> {
    return this.request<T>(endpoint, {
      method: "POST",
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  // PUT request
  async put<T>(endpoint: string, data?: unknown): Promise<T> {
    return this.request<T>(endpoint, {
      method: "PUT",
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  // PATCH request
  async patch<T>(endpoint: string, data?: unknown): Promise<T> {
    return this.request<T>(endpoint, {
      method: "PATCH",
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  // DELETE request
  async delete<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, {
      method: "DELETE",
    });
  }
}

// Export singleton instance
export const apiClient = new ApiClient();
export default apiClient;
