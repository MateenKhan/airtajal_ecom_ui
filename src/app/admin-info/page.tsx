"use client"

import { useState } from 'react'

export default function AdminInfoPage() {
  const [showDetails, setShowDetails] = useState(false)

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-6">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">Admin Access Information</h1>
          
          {/* Admin Dashboard Access */}
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">🔐 Admin Dashboard Access</h2>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
              <div className="space-y-3">
                <div>
                  <span className="font-medium text-blue-800">Admin URL:</span>
                  <a 
                    href="http://localhost:9000/app" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="ml-2 text-blue-600 hover:text-blue-800 underline"
                  >
                    http://localhost:9000/app
                  </a>
                </div>
                <div>
                  <span className="font-medium text-blue-800">Backend Port:</span>
                  <span className="ml-2 text-gray-700">9000</span>
                </div>
                <div>
                  <span className="font-medium text-blue-800">Status:</span>
                  <span className="ml-2 text-green-600">✅ Available when backend is running</span>
                </div>
              </div>
            </div>
          </div>

          {/* How to Access */}
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">📋 How to Access Admin</h2>
            <div className="space-y-4">
              <div className="bg-gray-50 border rounded-lg p-4">
                <h3 className="font-medium text-gray-800 mb-2">Step 1: Start Backend Server</h3>
                <code className="bg-gray-800 text-green-400 px-3 py-1 rounded text-sm">
                  cd base/backend && npm run dev
                </code>
              </div>
              
              <div className="bg-gray-50 border rounded-lg p-4">
                <h3 className="font-medium text-gray-800 mb-2">Step 2: Open Admin Dashboard</h3>
                <p className="text-gray-600 mb-2">Visit: 
                  <a 
                    href="http://localhost:9000/app" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="ml-1 text-blue-600 hover:text-blue-800 underline"
                  >
                    http://localhost:9000/app
                  </a>
                </p>
              </div>

              <div className="bg-gray-50 border rounded-lg p-4">
                <h3 className="font-medium text-gray-800 mb-2">Step 3: Create Admin User</h3>
                <p className="text-gray-600">First time? You'll be prompted to create an admin account.</p>
              </div>
            </div>
          </div>

          {/* Admin Features */}
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">⚡ Admin Features Available</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <h3 className="font-medium text-green-800 mb-2">📦 Product Management</h3>
                <ul className="text-sm text-green-700 space-y-1">
                  <li>• Add/Edit/Delete Products</li>
                  <li>• Manage Product Images</li>
                  <li>• Set Prices & Inventory</li>
                  <li>• Product Categories</li>
                </ul>
              </div>

              <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                <h3 className="font-medium text-purple-800 mb-2">📋 Order Management</h3>
                <ul className="text-sm text-purple-700 space-y-1">
                  <li>• View All Orders</li>
                  <li>• Update Order Status</li>
                  <li>• Process Refunds</li>
                  <li>• Customer Management</li>
                </ul>
              </div>

              <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                <h3 className="font-medium text-orange-800 mb-2">🎨 Collections</h3>
                <ul className="text-sm text-orange-700 space-y-1">
                  <li>• Manage Collections</li>
                  <li>• Edit "Carosel Images"</li>
                  <li>• Organize Products</li>
                  <li>• Featured Products</li>
                </ul>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h3 className="font-medium text-blue-800 mb-2">💳 Payments</h3>
                <ul className="text-sm text-blue-700 space-y-1">
                  <li>• Razorpay Integration</li>
                  <li>• Payment Status</li>
                  <li>• Transaction History</li>
                  <li>• Refund Management</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Technical Details */}
          <div className="mb-8">
            <button
              onClick={() => setShowDetails(!showDetails)}
              className="flex items-center text-gray-700 hover:text-gray-900 font-medium"
            >
              <span className="mr-2">{showDetails ? '▼' : '▶'}</span>
              Technical Configuration Details
            </button>
            
            {showDetails && (
              <div className="mt-4 bg-gray-50 border rounded-lg p-4">
                <div className="space-y-3 text-sm">
                  <div>
                    <span className="font-medium">Admin CORS:</span>
                    <span className="ml-2 text-gray-600">http://localhost:5173, http://localhost:9000</span>
                  </div>
                  <div>
                    <span className="font-medium">JWT Secret:</span>
                    <span className="ml-2 text-gray-600">supersecret</span>
                  </div>
                  <div>
                    <span className="font-medium">Database:</span>
                    <span className="ml-2 text-gray-600">PostgreSQL (medusa-my-medusa-store)</span>
                  </div>
                  <div>
                    <span className="font-medium">Admin Config:</span>
                    <span className="ml-2 text-gray-600">base/backend/src/admin/config.ts</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Quick Actions */}
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 border rounded-lg p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">🚀 Quick Actions</h2>
            <div className="flex flex-wrap gap-3">
              <a
                href="http://localhost:9000/app"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Open Admin Dashboard
              </a>
              <a
                href="http://localhost:8000"
                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
              >
                View Storefront
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}