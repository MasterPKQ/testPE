/**
 * Token Debug Helper
 * Add this to any page to debug token issues
 */

export const debugToken = () => {
  if (typeof window === "undefined") {
    console.log("⚠️ Server-side - cannot debug token");
    return;
  }

  console.log("🔍 Token Debug Info:");
  console.log("─────────────────────────────────────");

  // Check all cookies
  const allCookies = document.cookie;
  console.log("📦 All Cookies:", allCookies || "(empty)");

  // Check specific cookies
  const getCookie = (name: string) => {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) {
      return parts.pop()?.split(";").shift();
    }
    return null;
  };

  const accessToken = getCookie("accessToken");
  const access_token = getCookie("access_token");
  const token = getCookie("token");

  console.log("🔑 Cookie 'accessToken':", accessToken || "(not found)");
  console.log("🔑 Cookie 'access_token':", access_token || "(not found)");
  console.log("🔑 Cookie 'token':", token || "(not found - might be HttpOnly)");

  // Check localStorage
  const lsToken = localStorage.getItem("access_token");
  console.log("💾 localStorage 'access_token':", lsToken || "(not found)");

  // Check what will be sent
  const finalToken = accessToken || access_token || lsToken;
  if (finalToken) {
    console.log("✅ Token will be sent in Authorization header");
    console.log("   Bearer", finalToken.substring(0, 20) + "...");
  } else {
    console.log("📦 Relying on HttpOnly cookie (automatic by browser)");
  }

  // Check API URL
  console.log("🌐 API URL:", process.env.NEXT_PUBLIC_API_URL);

  console.log("─────────────────────────────────────");
};

/**
 * Test API call with current token
 */
export const testApiCall = async () => {
  try {
    console.log("🧪 Testing API call...");
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/templates`, {
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
    });

    console.log("📡 Response Status:", response.status);
    console.log("📡 Response Headers:", Object.fromEntries(response.headers.entries()));

    if (response.ok) {
      const data = await response.json();
      console.log("✅ API call successful!");
      console.log("📦 Data:", data);
    } else {
      console.error("❌ API call failed!");
      const error = await response.text();
      console.error("Error:", error);
    }
  } catch (error) {
    console.error("❌ API call error:", error);
  }
};
