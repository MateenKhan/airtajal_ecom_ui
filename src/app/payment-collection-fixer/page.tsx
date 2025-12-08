"use client"

import { useState, useEffect } from 'react'

interface PaymentCollection {
  id: string
  amount: number | null
  currency_code: string
  status: string
  created_at: string
}

export default function PaymentCollectionFixerPage() {
  const [collections, setCollections] = useState<PaymentCollection[]>([])
  const [loading, setLoading] = useState(true)
  const [fixing, setFixing] = useState<string | null>(null)
  const [results, setResults] = useState<any[]>([])

  useEffect(() => {
    fetchCollectionsWithIssues()
  }, [])

  const fetchCollectionsWithIssues = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/store/payment-collection-fix')
      const data = await response.json()
      
      if (data.success) {
        setCollections(data.collections_with_issues)
        console.log('Collections with issues:', data.collections_with_issues)
      }
    } catch (error) {
      console.error('Error fetching collections:', error)
    } finally {
      setLoading(false)
    }
  }

  const fixPaymentCollection = async (collectionId: string, amount: number, currency: string) => {
    try {
      setFixing(collectionId)
      
      const response = await fetch('/api/store/payment-collection-fix', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          payment_collection_id: collectionId,
          amount: amount,
          currency_code: currency
        })
      })
      
      const result = await response.json()
      
      if (result.success) {
        setResults(prev => [...prev, result])
        // Refresh the list
        fetchCollectionsWithIssues()
      } else {
        console.error('Fix failed:', result.error)
      }
    } catch (error) {
      console.error('Error fixing collection:', error)
    } finally {
      setFixing(null)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-6xl mx-auto px-6">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">💰 Payment Collection Amount Fixer</h1>
          
          {/* Description */}
          <div className="mb-8">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
              <h2 className="text-lg font-semibold text-blue-800 mb-2">🔧 What This Tool Does</h2>
              <p className="text-blue-700 mb-3">
                This tool identifies payment collections that have missing or zero amounts and helps fix them.
                Payment collections should always have the correct total amount stored.
              </p>
              <div className="text-sm text-blue-600">
                <strong>Common Issues:</strong>
                <ul className="list-disc list-inside mt-2 space-y-1">
                  <li>Payment collection amount is null or 0</li>
                  <li>Amount not properly saved during checkout</li>
                  <li>Currency code missing or incorrect</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Refresh Button */}
          <div className="mb-6">
            <button
              onClick={fetchCollectionsWithIssues}
              disabled={loading}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              {loading ? 'Loading...' : 'Refresh Collections'}
            </button>
          </div>

          {/* Collections with Issues */}
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">
              📋 Collections with Amount Issues ({collections.length})
            </h2>
            
            {loading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                <p className="text-gray-600 mt-2">Loading collections...</p>
              </div>
            ) : collections.length === 0 ? (
              <div className="bg-green-50 border border-green-200 rounded-lg p-6 text-center">
                <div className="text-green-600 text-lg font-medium mb-2">✅ All Good!</div>
                <p className="text-green-700">No payment collections found with amount issues.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {collections.map((collection) => (
                  <div key={collection.id} className="bg-red-50 border border-red-200 rounded-lg p-4">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="font-medium text-gray-800 mb-2">
                          Collection ID: {collection.id}
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                          <div>
                            <span className="text-gray-600">Amount:</span>
                            <span className="ml-1 font-medium text-red-600">
                              {collection.amount || 'NULL/0'}
                            </span>
                          </div>
                          <div>
                            <span className="text-gray-600">Currency:</span>
                            <span className="ml-1 font-medium">
                              {collection.currency_code || 'N/A'}
                            </span>
                          </div>
                          <div>
                            <span className="text-gray-600">Status:</span>
                            <span className="ml-1 font-medium">
                              {collection.status}
                            </span>
                          </div>
                          <div>
                            <span className="text-gray-600">Created:</span>
                            <span className="ml-1 font-medium">
                              {new Date(collection.created_at).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="ml-4 flex space-x-2">
                        <input
                          type="number"
                          placeholder="Amount"
                          className="w-24 px-2 py-1 border rounded text-sm"
                          id={`amount-${collection.id}`}
                          defaultValue="100"
                        />
                        <select
                          className="px-2 py-1 border rounded text-sm"
                          id={`currency-${collection.id}`}
                          defaultValue="INR"
                        >
                          <option value="INR">INR</option>
                          <option value="USD">USD</option>
                          <option value="EUR">EUR</option>
                        </select>
                        <button
                          onClick={() => {
                            const amountInput = document.getElementById(`amount-${collection.id}`) as HTMLInputElement
                            const currencySelect = document.getElementById(`currency-${collection.id}`) as HTMLSelectElement
                            const amount = parseFloat(amountInput.value)
                            const currency = currencySelect.value
                            
                            if (amount && amount > 0) {
                              fixPaymentCollection(collection.id, amount, currency)
                            } else {
                              alert('Please enter a valid amount')
                            }
                          }}
                          disabled={fixing === collection.id}
                          className="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700 transition-colors disabled:opacity-50"
                        >
                          {fixing === collection.id ? 'Fixing...' : 'Fix'}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Fix Results */}
          {results.length > 0 && (
            <div className="mb-8">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">✅ Fix Results</h2>
              <div className="space-y-3">
                {results.map((result, index) => (
                  <div key={index} className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <div className="font-medium text-green-800 mb-2">
                      {result.message}
                    </div>
                    <div className="text-sm text-green-700 grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div>
                        <span className="font-medium">Collection:</span>
                        <span className="ml-1">{result.data.payment_collection_id}</span>
                      </div>
                      <div>
                        <span className="font-medium">Old Amount:</span>
                        <span className="ml-1">{result.data.old_amount || 'NULL'}</span>
                      </div>
                      <div>
                        <span className="font-medium">New Amount:</span>
                        <span className="ml-1">{result.data.new_amount}</span>
                      </div>
                      <div>
                        <span className="font-medium">Currency:</span>
                        <span className="ml-1">{result.data.currency_code}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Instructions */}
          <div className="bg-gray-50 border rounded-lg p-6">
            <h3 className="font-semibold text-gray-800 mb-3">📖 How to Use</h3>
            <ol className="list-decimal list-inside text-sm text-gray-700 space-y-2">
              <li>Click "Refresh Collections" to find payment collections with missing amounts</li>
              <li>For each collection, enter the correct amount and select currency</li>
              <li>Click "Fix" to update the payment collection in the database</li>
              <li>The collection will be removed from the list once fixed</li>
              <li>Check the "Fix Results" section to see what was updated</li>
            </ol>
            
            <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded">
              <p className="text-sm text-yellow-800">
                <strong>Note:</strong> This tool directly updates the database. Make sure you enter the correct amounts.
                The amounts should match what customers actually paid.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}