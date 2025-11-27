/* eslint-disable @typescript-eslint/no-explicit-any */

type CustomOptions = RequestInit & {
    baseUrl?: string;
};

class HttpError extends Error {
  status: number
  payload: unknown

  constructor({status, payload}: {status: number, payload: unknown}) {
    super("HTTP Error")
    this.status = status
    this.payload = payload
  }
}

/**
 * Helper function to get cookie value by name
 */
const getCookie = (name: string): string | null => {
  if (typeof document === "undefined") return null;
  
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  
  if (parts.length === 2) {
    const cookieValue = parts.pop()?.split(";").shift();
    return cookieValue || null;
  }
  
  return null;
};

const request = async <Response>(method: "GET" | "POST" | "PUT" | "DELETE", url: string, options?: CustomOptions | undefined) => {
    const body = options?.body ? JSON.stringify(options.body) : undefined;
    
    // Get token from cookie or localStorage
    let token = null;
    if (typeof window !== "undefined") {
      token = getCookie("accessToken") || getCookie("access_token") || localStorage.getItem("access_token");
    }
    
    const headers = {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options?.headers || {}),
    };
    
    const baseUrl = options?.baseUrl === undefined ? process.env.NEXT_PUBLIC_API_URL : options.baseUrl;

    const fullUrl = url.startsWith('/') ? `${baseUrl}${url}` : `${baseUrl}/${url}`;
    
    if (token) {
      console.log("🔑 Token attached to request:", url);
    } else {
      console.warn("⚠️ No token found for request:", url);
    }
    
    const res = await fetch(fullUrl, {
        method,
        ...options,
        headers,
        body,
        credentials: 'include', // Important: Send cookies with requests
    });
    const payload: Response = await res.json()
    const data = {
        status: res.status,
        payload
    }
    if(!res.ok) {
        throw new HttpError(data)
    }
    return data
}

const http = {
    get: <Response>(url: string, options?: Omit<CustomOptions, 'body'> | undefined) => request<Response>("GET", url, options),
    post: <Response>(url: string, body: any, options?: Omit<CustomOptions, 'body'> | undefined) => request<Response>("POST", url, {...options, body}),
    put: <Response>(url: string, body: any, options?: Omit<CustomOptions, 'body'> | undefined) => request<Response>("PUT", url, {...options, body}),
    delete: <Response>(url: string, body: any, options?: Omit<CustomOptions, 'body'> | undefined) => request<Response>("DELETE", url, {...options, body})
}

export default http;