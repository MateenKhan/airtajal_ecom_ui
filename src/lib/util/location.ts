export interface LocationCoordinates {
  latitude: number
  longitude: number
}

export interface AddressFromLocation {
  formatted_address: string
  street_number?: string
  route?: string
  locality: string
  administrative_area_level_1: string
  administrative_area_level_2?: string
  country: string
  postal_code: string
  place_id?: string
}

export class LocationService {
  private static instance: LocationService
  private watchId: number | null = null

  static getInstance(): LocationService {
    if (!LocationService.instance) {
      LocationService.instance = new LocationService()
    }
    return LocationService.instance
  }

  // Get current location using HTML5 Geolocation API
  async getCurrentLocation(): Promise<LocationCoordinates> {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocation is not supported by this browser'))
        return
      }

      const options = {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 300000 // 5 minutes cache
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
          })
        },
        (error) => {
          let errorMessage = 'Unable to retrieve location'
          
          switch (error.code) {
            case error.PERMISSION_DENIED:
              errorMessage = 'Location access denied. Please allow location access.'
              break
            case error.POSITION_UNAVAILABLE:
              errorMessage = 'Location unavailable. Please try again or enter address manually.'
              break
            case error.TIMEOUT:
              errorMessage = 'Location request timed out. Please try again.'
              break
          }
          
          reject(new Error(errorMessage))
        },
        options
      )
    })
  }

  // Get address from coordinates using reverse geocoding via our API route
  async getAddressFromCoordinates(coords: LocationCoordinates): Promise<AddressFromLocation | null> {
    try {
      const response = await fetch(
        `/api/geocode?type=reverse&lat=${coords.latitude}&lon=${coords.longitude}`
      )

      if (!response.ok) {
        throw new Error('Address lookup service unavailable')
      }

      const data = await response.json()
      
      if (!data || !data.address) {
        return null
      }

      const address = data.address
      
      return {
        formatted_address: data.display_name,
        street_number: address.house_number || '',
        route: address.road || address.street || '',
        locality: address.city || address.town || address.village || address.suburb || '',
        administrative_area_level_1: address.state || address.region || '',
        administrative_area_level_2: address.district || address.county || '',
        country: address.country || 'India',
        postal_code: address.postcode || '',
        place_id: data.place_id?.toString()
      }
    } catch (error) {
      console.error('Address lookup failed:', error)
      return null
    }
  }

  // Get coordinates from address (forward geocoding) via our API route
  async getCoordinatesFromAddress(address: string): Promise<LocationCoordinates | null> {
    try {
      const response = await fetch(
        `/api/geocode?type=forward&address=${encodeURIComponent(address)}`
      )

      if (!response.ok) {
        throw new Error('Geocoding service unavailable')
      }

      const data = await response.json()
      
      if (!data || data.length === 0) {
        return null
      }

      return {
        latitude: parseFloat(data[0].lat),
        longitude: parseFloat(data[0].lon)
      }
    } catch (error) {
      console.error('Error in forward geocoding:', error)
      return null
    }
  }
}