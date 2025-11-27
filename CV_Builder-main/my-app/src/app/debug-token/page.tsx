"use client";

import { debugToken, testApiCall } from "@/lib/debugToken";
import { useEffect } from "react";

export default function TokenDebugPage() {
  useEffect(() => {
    debugToken();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">🔍 Token Debug Tool</h1>

        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
          <div className="flex gap-4">
            <button
              onClick={debugToken}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              🔍 Debug Token
            </button>
            <button
              onClick={testApiCall}
              className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700"
            >
              🧪 Test API Call
            </button>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">Instructions</h2>
          <ol className="list-decimal list-inside space-y-3 text-gray-700">
            <li>
              <strong>Login first</strong> - Go to{" "}
              <a href="/login" className="text-blue-600 underline">
                /login
              </a>{" "}
              and login
            </li>
            <li>
              <strong>Come back here</strong> - Return to this page
            </li>
            <li>
              <strong>Click &quot;Debug Token&quot;</strong> - Check console for token info
            </li>
            <li>
              <strong>Click &quot;Test API Call&quot;</strong> - Test actual API request
            </li>
            <li>
              <strong>Check Console</strong> - Open DevTools → Console tab
            </li>
          </ol>

          <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded">
            <p className="text-sm text-yellow-800">
              <strong>⚠️ Note:</strong> If you see &quot;token: (not found - might be HttpOnly)&quot;,
              that&apos;s OK! HttpOnly cookies are automatically sent by browser.
            </p>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6 mt-6">
          <h2 className="text-xl font-semibold mb-4">Expected Console Output</h2>
          <pre className="bg-gray-900 text-green-400 p-4 rounded-lg overflow-x-auto text-sm">
{`🔍 Token Debug Info:
─────────────────────────────────────
📦 All Cookies: (check what you have)
🔑 Cookie 'accessToken': (not found)
🔑 Cookie 'access_token': (not found)
🔑 Cookie 'token': (not found - might be HttpOnly)
💾 localStorage 'access_token': (not found)
📦 Relying on HttpOnly cookie (automatic by browser)
🌐 API URL: http://localhost:8080/api
─────────────────────────────────────`}
          </pre>
        </div>

        <div className="bg-white rounded-lg shadow p-6 mt-6">
          <h2 className="text-xl font-semibold mb-4">Common Issues</h2>
          <div className="space-y-4">
            <div className="border-l-4 border-red-500 pl-4">
              <h3 className="font-semibold text-red-700">401 Unauthorized</h3>
              <p className="text-sm text-gray-600 mt-1">
                Backend không nhận được cookie hoặc token invalid.
                <br />
                Check: Backend CORS phải có <code className="bg-gray-100 px-1 rounded">credentials: true</code>
              </p>
            </div>

            <div className="border-l-4 border-orange-500 pl-4">
              <h3 className="font-semibold text-orange-700">CORS Error</h3>
              <p className="text-sm text-gray-600 mt-1">
                Backend chưa enable CORS hoặc không allow credentials.
                <br />
                Fix: Add CORS config trong backend (xem TOKEN_AUTH_FIX.md)
              </p>
            </div>

            <div className="border-l-4 border-blue-500 pl-4">
              <h3 className="font-semibold text-blue-700">No Cookie Sent</h3>
              <p className="text-sm text-gray-600 mt-1">
                Cookie domain mismatch hoặc chưa login.
                <br />
                Check: DevTools → Network → Request Headers → Cookie
              </p>
            </div>
          </div>
        </div>

        <div className="bg-gray-900 text-white rounded-lg shadow p-6 mt-6">
          <h2 className="text-xl font-semibold mb-4">Current Configuration</h2>
          <div className="space-y-2 text-sm font-mono">
            <div>
              <span className="text-gray-400">Frontend:</span>{" "}
              <span className="text-green-400">http://localhost:3000</span>
            </div>
            <div>
              <span className="text-gray-400">Backend:</span>{" "}
              <span className="text-green-400">{process.env.NEXT_PUBLIC_API_URL}</span>
            </div>
            <div>
              <span className="text-gray-400">Credentials:</span>{" "}
              <span className="text-green-400">include</span>
            </div>
            <div>
              <span className="text-gray-400">Cookie Name:</span>{" "}
              <span className="text-yellow-400">token</span> (HttpOnly)
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
