"use client"

import { useState, useEffect } from 'react'

export default function AuthCodeInfoPage() {
  const [authInfo, setAuthInfo] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    // Try to fetch auth info from backend
    fetch('/api/admin/auth-info')
      .then(res => res.json())
      .then(data => {
        setAuthInfo(data)
        console.log('Auth Info:', data)
      })
      .catch(err => {
        setError(err.message)
        console.error('Error:', err)
      })
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-6xl mx-auto px-6">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">🔐 Authentication Code Locations</h1>
          
          {/* Medusa v2 Authentication Overview */}
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">📋 Medusa v2 Authentication Architecture</h2>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
              <div className="space-y-4">
                <div>
                  <h3 className="font-medium text-blue-800 mb-2">🏗️ Built-in Framework Authentication</h3>
                  <p className="text-blue-700 text-sm">
                    Medusa v2 has authentication built into the framework core. Unlike custom implementations, 
                    the JWT handling, user management, and session logic are part of <code>@medusajs/framework</code>.
                  </p>
                </div>
                <div>
                  <h3 className="font-medium text-blue-800 mb-2">🔑 JWT Token Handling</h3>
                  <p className="text-blue-700 text-sm">
                    JWT tokens are automatically generated, validated, and managed by the framework. 
                    The <code>JWT_SECRET</code> in your .env file is used by the framework's auth service.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Configuration Locations */}
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">⚙️ Authentication Configuration</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-gray-50 border rounded-lg p-4">
                <h3 className="font-medium text-gray-800 mb-2">📁 medusa-config.ts</h3>
                <code className="text-xs bg-gray-800 text-green-400 p-2 rounded block">
                  {`projectConfig: {
  http: {
    jwtSecret: process.env.JWT_SECRET,
    cookieSecret: process.env.COOKIE_SECRET,
    authCors: process.env.AUTH_CORS
  }
}`}
                </code>
              </div>
              
              <div className="bg-gray-50 border rounded-lg p-4">
                <h3 className="font-medium text-gray-800 mb-2">🔐 .env Configuration</h3>
                <code className="text-xs bg-gray-800 text-green-400 p-2 rounded block">
                  {`JWT_SECRET=supersecret
COOKIE_SECRET=supersecret
AUTH_CORS=http://localhost:5173,http://localhost:9000`}
                </code>
              </div>
            </div>
          </div>

          {/* Framework Authentication Flow */}
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">🔄 Authentication Flow</h2>
            <div className="space-y-4">
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <h3 className="font-medium text-green-800 mb-2">1. Admin Login</h3>
                <p className="text-green-700 text-sm mb-2">
                  <strong>Endpoint:</strong> <code>POST /admin/auth/session</code>
                </p>
                <p className="text-green-700 text-sm">
                  Framework automatically handles login, creates JWT token, sets HTTP-only cookies.
                </p>
              </div>

              <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                <h3 className="font-medium text-purple-800 mb-2">2. Token Validation</h3>
                <p className="text-purple-700 text-sm mb-2">
                  <strong>Middleware:</strong> Built into <code>@medusajs/framework/http</code>
                </p>
                <p className="text-purple-700 text-sm">
                  Every request to <code>/admin/*</code> routes automatically validates JWT tokens.
                </p>
              </div>

              <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                <h3 className="font-medium text-orange-800 mb-2">3. User Context</h3>
                <p className="text-orange-700 text-sm mb-2">
                  <strong>Access:</strong> <code>req.auth_context</code> in API routes
                </p>
                <p className="text-orange-700 text-sm">
                  Framework injects authenticated user context into request object.
                </p>
              </div>
            </div>
          </div>

          {/* Code Locations */}
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">📂 Where Authentication Code Lives</h2>
            <div className="space-y-3">
              <div className="bg-gray-50 border rounded-lg p-4">
                <h3 className="font-medium text-gray-800 mb-2">🏛️ Framework Core (Not in your project)</h3>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• <code>@medusajs/framework/auth</code> - Auth service implementation</li>
                  <li>• <code>@medusajs/framework/http</code> - HTTP middleware & JWT validation</li>
                  <li>• <code>@medusajs/utils/auth</code> - Auth utilities and providers</li>
                  <li>• <code>@medusajs/types/auth</code> - TypeScript auth types</li>
                </ul>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h3 className="font-medium text-blue-800 mb-2">🔧 Your Project Configuration</h3>
                <ul className="text-sm text-blue-700 space-y-1">
                  <li>• <code>base/backend/medusa-config.ts</code> - JWT & auth configuration</li>
                  <li>• <code>base/backend/.env</code> - JWT secrets and CORS settings</li>
                  <li>• <code>base/backend/src/api/admin/*</code> - Protected admin routes</li>
                  <li>• <code>base/backend/src/api/middlewares.ts</code> - Custom middleware (optional)</li>
                </ul>
              </div>
            </div>
          </div>

          {/* API Response */}
          {loading && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <p className="text-yellow-800">Loading authentication info from backend...</p>
            </div>
          )}

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-red-800">Error: {error}</p>
              <p className="text-red-600 text-sm mt-2">
                This is expected if you're not authenticated as an admin user.
              </p>
            </div>
          )}

          {authInfo && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <h3 className="font-medium text-green-800 mb-2">🔍 Live Authentication Info</h3>
              <pre className="text-xs bg-white p-3 rounded overflow-auto max-h-64">
                {JSON.stringify(authInfo, null, 2)}
              </pre>
            </div>
          )}

          {/* Custom Authentication Example */}
          <div className="mt-8">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">💡 Custom Authentication Example</h2>
            <div className="bg-gray-50 border rounded-lg p-4">
              <h3 className="font-medium text-gray-800 mb-2">Creating Custom Auth Middleware</h3>
              <p className="text-gray-600 text-sm mb-3">
                If you need custom authentication logic, create <code>base/backend/src/api/middlewares.ts</code>:
              </p>
              <code className="text-xs bg-gray-800 text-green-400 p-3 rounded block">
{`import { defineMiddlewares } from "@medusajs/framework/http"

const customAuth = (req, res, next) => {
  // Custom JWT validation logic
  const token = req.headers.authorization?.replace('Bearer ', '')
  
  if (!token) {
    return res.status(401).json({ error: 'No token provided' })
  }
  
  // Validate token with your custom logic
  // req.user = decodedUser
  next()
}

export default defineMiddlewares({
  routes: [
    {
      matcher: "/admin/custom/*",
      middlewares: [customAuth]
    }
  ]
})`}
              </code>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}