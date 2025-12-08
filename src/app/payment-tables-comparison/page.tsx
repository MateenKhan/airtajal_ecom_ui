"use client"

import { useState, useEffect } from 'react'

export default function PaymentTablesComparisonPage() {
  const [comparison, setComparison] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchComparison()
  }, [])

  const fetchComparison = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/admin/payment-tables-comparison')
      const data = await response.json()
      
      if (data.success) {
        setComparison(data.comparison)
        console.log('Payment Tables Comparison:', data.comparison)
      } else {
        setError(data.error)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Network error')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading payment tables comparison...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 max-w-md">
          <h2 className="text-red-800 font-semibold mb-2">Error</h2>
          <p className="text-red-700">{error}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-6">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">💳 Payment Tables Comparison & Razorpay Debug</h1>
          
          {/* Table Explanations */}
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">📋 Database Tables Explained</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* Payment Collection */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h3 className="font-semibold text-blue-800 mb-2">🗂️ Payment Collection</h3>
                <div className="text-sm text-blue-700 space-y-2">
                  <p><strong>Purpose:</strong> {comparison?.tableExplanation?.payment_collection?.purpose}</p>
                  <p><strong>Contains:</strong> {comparison?.tableExplanation?.payment_collection?.contains}</p>
                  <p><strong>Relationship:</strong> {comparison?.tableExplanation?.payment_collection?.relationship}</p>
                  <p><strong>Amount:</strong> {comparison?.tableExplanation?.payment_collection?.amount_meaning}</p>
                </div>
              </div>

              {/* Payment Session */}
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <h3 className="font-semibold text-green-800 mb-2">🔗 Payment Session</h3>
                <div className="text-sm text-green-700 space-y-2">
                  <p><strong>Purpose:</strong> {comparison?.tableExplanation?.payment_session?.purpose}</p>
                  <p><strong>Contains:</strong> {comparison?.tableExplanation?.payment_session?.contains}</p>
                  <p><strong>Relationship:</strong> {comparison?.tableExplanation?.payment_session?.relationship}</p>
                  <p><strong>Amount:</strong> {comparison?.tableExplanation?.payment_session?.amount_meaning}</p>
                </div>
              </div>

              {/* Payment */}
              <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                <h3 className="font-semibold text-purple-800 mb-2">✅ Payment</h3>
                <div className="text-sm text-purple-700 space-y-2">
                  <p><strong>Purpose:</strong> {comparison?.tableExplanation?.payment?.purpose}</p>
                  <p><strong>Contains:</strong> {comparison?.tableExplanation?.payment?.contains}</p>
                  <p><strong>Relationship:</strong> {comparison?.tableExplanation?.payment?.relationship}</p>
                  <p><strong>Amount:</strong> {comparison?.tableExplanation?.payment?.amount_meaning}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Razorpay Amount Flow */}
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">💰 Razorpay Amount Conversion Flow</h2>
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
              <div className="space-y-3">
                {comparison?.razorpayAmountFlow && Object.entries(comparison.razorpayAmountFlow).map(([key, value]) => (
                  <div key={key} className="flex items-start">
                    <span className="bg-yellow-200 text-yellow-800 px-2 py-1 rounded text-xs font-medium mr-3 mt-0.5">
                      {key.replace('step', 'Step ').replace('conversion_formula', 'Formula')}
                    </span>
                    <span className="text-yellow-800">{value as string}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Current Data Summary */}
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">📊 Current Database Status</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-white border rounded-lg p-4">
                <h3 className="font-medium text-gray-800 mb-2">Payment Collections</h3>
                <p className="text-2xl font-bold text-blue-600">{comparison?.currentData?.payment_collections?.total || 0}</p>
              </div>
              <div className="bg-white border rounded-lg p-4">
                <h3 className="font-medium text-gray-800 mb-2">Payment Sessions</h3>
                <p className="text-2xl font-bold text-green-600">{comparison?.currentData?.payment_sessions?.total || 0}</p>
                <p className="text-sm text-gray-600">Razorpay: {comparison?.currentData?.payment_sessions?.razorpay_sessions || 0}</p>
              </div>
              <div className="bg-white border rounded-lg p-4">
                <h3 className="font-medium text-gray-800 mb-2">Completed Payments</h3>
                <p className="text-2xl font-bold text-purple-600">{comparison?.currentData?.payments?.total || 0}</p>
              </div>
            </div>
          </div>

          {/* Razorpay Amount Analysis */}
          {comparison?.razorpayAnalysis && (
            <div className="mb-8">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">🔍 Razorpay Amount Debug</h2>
              
              {/* Summary */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <h3 className="font-medium text-green-800 mb-2">✅ Correct Conversions</h3>
                  <p className="text-2xl font-bold text-green-600">
                    {comparison.razorpayAnalysis.summary.correct_conversions}
                  </p>
                </div>
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <h3 className="font-medium text-red-800 mb-2">❌ Incorrect Conversions</h3>
                  <p className="text-2xl font-bold text-red-600">
                    {comparison.razorpayAnalysis.summary.incorrect_conversions}
                  </p>
                </div>
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <h3 className="font-medium text-yellow-800 mb-2">⚠️ Missing Data</h3>
                  <p className="text-2xl font-bold text-yellow-600">
                    {comparison.razorpayAnalysis.summary.missing_razorpay_data}
                  </p>
                </div>
              </div>

              {/* Detailed Analysis */}
              {comparison.razorpayAnalysis.amount_conversions.length > 0 && (
                <div className="bg-white border rounded-lg overflow-hidden">
                  <div className="p-4 border-b bg-gray-50">
                    <h3 className="font-medium text-gray-800">Razorpay Amount Conversions</h3>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="text-left p-3 font-medium">Session ID</th>
                          <th className="text-left p-3 font-medium">Medusa Amount (₹)</th>
                          <th className="text-left p-3 font-medium">Razorpay Amount (paise)</th>
                          <th className="text-left p-3 font-medium">Expected (paise)</th>
                          <th className="text-left p-3 font-medium">Status</th>
                          <th className="text-left p-3 font-medium">Razorpay Order ID</th>
                        </tr>
                      </thead>
                      <tbody>
                        {comparison.razorpayAnalysis.amount_conversions.map((conversion: any, index: number) => (
                          <tr key={index} className="border-b hover:bg-gray-50">
                            <td className="p-3 font-mono text-xs">{conversion.session_id?.substring(0, 8)}...</td>
                            <td className="p-3 font-medium">₹{conversion.medusa_amount}</td>
                            <td className="p-3 font-medium">{conversion.razorpay_amount || 'N/A'}</td>
                            <td className="p-3 text-gray-600">{conversion.medusa_amount * 100}</td>
                            <td className="p-3">
                              {conversion.conversion_correct ? (
                                <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-xs">✅ Correct</span>
                              ) : conversion.razorpay_amount ? (
                                <span className="bg-red-100 text-red-800 px-2 py-1 rounded text-xs">❌ Wrong</span>
                              ) : (
                                <span className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded text-xs">⚠️ Missing</span>
                              )}
                            </td>
                            <td className="p-3 font-mono text-xs">{conversion.razorpay_order_id || 'N/A'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Recent Payment Collections */}
          {comparison?.currentData?.payment_collections?.data?.length > 0 && (
            <div className="mb-8">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">📋 Recent Payment Collections</h2>
              <div className="bg-white border rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="text-left p-3 font-medium">Collection ID</th>
                        <th className="text-left p-3 font-medium">Amount</th>
                        <th className="text-left p-3 font-medium">Currency</th>
                        <th className="text-left p-3 font-medium">Status</th>
                        <th className="text-left p-3 font-medium">Order Total</th>
                        <th className="text-left p-3 font-medium">Created</th>
                      </tr>
                    </thead>
                    <tbody>
                      {comparison.currentData.payment_collections.data.map((collection: any, index: number) => (
                        <tr key={index} className="border-b hover:bg-gray-50">
                          <td className="p-3 font-mono text-xs">{collection.collection_id?.substring(0, 8)}...</td>
                          <td className="p-3 font-medium">
                            {collection.amount ? `₹${collection.amount}` : (
                              <span className="text-red-600">NULL</span>
                            )}
                          </td>
                          <td className="p-3">{collection.currency}</td>
                          <td className="p-3">
                            <span className={`px-2 py-1 rounded text-xs ${
                              collection.status === 'not_paid' ? 'bg-red-100 text-red-800' :
                              collection.status === 'authorized' ? 'bg-green-100 text-green-800' :
                              'bg-yellow-100 text-yellow-800'
                            }`}>
                              {collection.status}
                            </span>
                          </td>
                          <td className="p-3">₹{collection.order_total}</td>
                          <td className="p-3 text-gray-600">
                            {new Date(collection.created_at).toLocaleDateString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Refresh Button */}
          <div className="text-center">
            <button
              onClick={fetchComparison}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Refresh Analysis
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}