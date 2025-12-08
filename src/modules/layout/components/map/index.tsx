"use client"
import React from "react"

type Props = {
  location?: string
  height?: number
  useCustomLocation?: boolean
}

export default function MapAboveFooter({ 
  location = "Copenhagen, DK", 
  height = 320,
  useCustomLocation = true 
}: Props) {
  
  // Your real business location - Airtajal | Best carpentry services | Aluminium | glass | wood Partitions
  // Using your exact embedded Google Maps code
  const customMapSrc = "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3619.0570592915797!2d78.38739663830911!3d17.39035528318234!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bcb95aa74fa1a0b%3A0xb74713db3897ac7f!2sAirtajal%20%7C%20Best%20carpentry%20services%20%7C%20Aluminium%20%7C%20glass%20%7C%20wood%20Partitions!5e1!3m2!1sen!2sin!4v1763547745260!5m2!1sen!2sin"
  
  // Fallback to location-based embed
  const locationBasedSrc = `https://www.google.com/maps?q=${encodeURIComponent(location)}&output=embed`
  
  // Use custom location if enabled, otherwise use the location prop
  const mapSrc = useCustomLocation ? customMapSrc : locationBasedSrc
  
  return (
    <div className="w-full bg-ui-surface">
      <div className="content-container py-8">
        <div className="mb-4 text-center">
          <h3 className="text-xl font-semibold text-gray-800 mb-2">Visit Airtajal</h3>
          <p className="text-gray-600">Best carpentry services | Aluminium | Glass | Wood Partitions</p>
        </div>
        <div className="w-full rounded-lg overflow-hidden shadow-lg">
          <iframe
            title="Airtajal - Best carpentry services | Aluminium | glass | wood Partitions"
            src={mapSrc}
            width="100%"
            height={height}
            style={{ border: 0 }}
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
        
        {/* Optional: Add a link to open in Google Maps */}
        <div className="text-center mt-4">
          <a
            href="https://maps.app.goo.gl/qoSN8c17P7VSXESM8"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
            </svg>
            Open in Google Maps
          </a>
        </div>
      </div>
    </div>
  )
}
