'use client'

import Footer from "../components/Footer"
import SearchNav from "../components/SearchNav"
import AuthModal from "../components/AuthModal"
import SavedSearchesModal from "../components/SavedSearchesModal"
import { useAuth } from '@/contexts/AuthContext'
import { APIProvider, Map, useMap } from '@vis.gl/react-google-maps'
import useMapDisplay, { Listing } from '../hooks/useMapDisplay'
import useSearchGate from '../hooks/useSearchGate'
import ListingMarker from '../components/map/ListingMarker'
import { useState, useRef, useEffect, useMemo, useCallback } from 'react'
import ListingTile from "../components/map/ListingTile"
import PlacesAutocomplete from "../components/map/PlacesAutocomplete"
import { useRouter, useSearchParams } from "next/navigation"
import { SavedSearch } from "../types/SavedSearch"
import Link from "next/link"

const MapEventHandler = ({ onIdle }: { onIdle: (map: google.maps.Map) => void }) => {
  const map = useMap()

  useEffect(() => {
    if (!map) return

    const listener = map.addListener('idle', () => onIdle(map))

    return () => {
      google.maps.event.removeListener(listener)
    }
  }, [map, onIdle])

  return null
}

const MapBoundsHandler = ({ listings, shouldFit, onBoundsApplied }: { listings: Listing[], shouldFit: boolean, onBoundsApplied: () => void }) => {
  const map = useMap()

  useEffect(() => {
    if (!map || !shouldFit || listings.length === 0) return

    const bounds = new google.maps.LatLngBounds()
    listings.forEach(listing => {
      if (listing.Latitude && listing.Longitude) {
        bounds.extend({ lat: listing.Latitude, lng: listing.Longitude })
      }
    })

    map.fitBounds(bounds)
    onBoundsApplied()
  }, [map, listings, shouldFit, onBoundsApplied])

  return null
}

const SavedSearchBoundsHandler = ({ bounds, onBoundsApplied }: { bounds: google.maps.LatLngBounds | null, onBoundsApplied: () => void }) => {
  const map = useMap()

  useEffect(() => {
    if (!map || !bounds) return
    map.fitBounds(bounds)
    onBoundsApplied()
  }, [map, bounds, onBoundsApplied])

  return null
}

const Search = () => {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { user, isLoading, signOut, saveSearch, saveSearchState, favorites, savedSearches } = useAuth()
  const searchGate = useSearchGate(!!user)
  const [searchQuery, setSearchQuery] = useState(() => searchParams.get('location') || '')
  const [mapBounds, setMapBounds] = useState<google.maps.LatLngBounds | null>(null)
  const [pendingMapBounds, setPendingMapBounds] = useState<google.maps.LatLngBounds | null>(null)
  const [showSearchAreaButton, setShowSearchAreaButton] = useState(false)
  const [mapCenter, setMapCenter] = useState({ lat: 40.5853, lng: -105.0844 })
  const [mapInitialized, setMapInitialized] = useState(false)
  const [priceDropdownOpen, setPriceDropdownOpen] = useState(false)
  const [minPrice, setMinPrice] = useState(0)
  const [maxPrice, setMaxPrice] = useState<number | null>(null)
  const [minPriceInput, setMinPriceInput] = useState('')
  const [maxPriceInput, setMaxPriceInput] = useState('')
  const [bedsDropdownOpen, setBedsDropdownOpen] = useState(false)
  const [minBeds, setMinBeds] = useState<number | null>(null)
  const [bathsDropdownOpen, setBathsDropdownOpen] = useState(false)
  const [minBaths, setMinBaths] = useState<number | null>(null)
  const [propertyTypesDropdownOpen, setPropertyTypesDropdownOpen] = useState(false)
  const [selectedPropertyTypes, setSelectedPropertyTypes] = useState<string[]>([
    'Income Property',
    'Residential',
    'Attached Dwelling'
  ])
  const [includeLand, setIncludeLand] = useState(false)
  const [newConstructionOnly, setNewConstructionOnly] = useState(false)
  const [selectedStatuses, setSelectedStatuses] = useState<string[]>(['Active'])
  const [mlsNumber, setMlsNumber] = useState('')
  const [authModalOpen, setAuthModalOpen] = useState(false)
  const [savedSearchesModalOpen, setSavedSearchesModalOpen] = useState(false)
  const [viewingFavorites, setViewingFavorites] = useState(false)
  const [shouldFitFavorites, setShouldFitFavorites] = useState(false)
  const [savedSearchBounds, setSavedSearchBounds] = useState<google.maps.LatLngBounds | null>(null)
  const [isApplyingSavedSearch, setIsApplyingSavedSearch] = useState(false)
  const [isApplyingFavorites, setIsApplyingFavorites] = useState(false)
  const [viewportBounds, setViewportBounds] = useState<google.maps.LatLngBounds | null>(null)
  const [fitListingsStage, setFitListingsStage] = useState<'idle' | 'waiting' | 'armed'>('idle')
  const [initialLocationParam] = useState(() => searchParams.get('location'))
  const [initialSavedSearchParam] = useState(() => searchParams.get('saved'))
  const [hasLoadedSavedSearch, setHasLoadedSavedSearch] = useState(false)
  const [isHydratingLocation, setIsHydratingLocation] = useState(() =>
    !!initialLocationParam && !!process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY
  )
  const finishLocationHydration = useCallback(() => setIsHydratingLocation(false), [])

  // Handle location URL parameter on mount
  useEffect(() => {
    if (!initialLocationParam || !isHydratingLocation) return

    let cancelled = false
    let retry: ReturnType<typeof setTimeout> | undefined

    // Wait for Google Maps API to be available
    const checkGoogleMaps = () => {
      if (window.google && window.google.maps && window.google.maps.places) {
        // Use Google Places Autocomplete Service to geocode the location
        const service = new google.maps.places.AutocompleteService()
        service.getPlacePredictions(
          { input: initialLocationParam },
          (predictions, status) => {
            if (cancelled) return
            if (status === google.maps.places.PlacesServiceStatus.OK && predictions && predictions.length > 0) {
              // Get the first prediction and convert it to a Place
              const placesService = new google.maps.places.PlacesService(document.createElement('div'))
              placesService.getDetails(
                { placeId: predictions[0].place_id },
                (place, detailStatus) => {
                  if (cancelled) return
                  if (detailStatus === google.maps.places.PlacesServiceStatus.OK && place && place.geometry?.location) {
                    const location = {
                      lat: place.geometry.location.lat(),
                      lng: place.geometry.location.lng()
                    }

                    // Create a 4-mile radius bounds around the location
                    const radiusInMeters = 4 * 1609.34
                    const center = new google.maps.LatLng(location.lat, location.lng)
                    const circle = new google.maps.Circle({
                      center: center,
                      radius: radiusInMeters
                    })
                    const bounds = circle.getBounds()

                    setMapCenter(location)
                    setMapInitialized(false)
                    if (bounds) {
                      setMapBounds(bounds)
                    }
                  }
                  finishLocationHydration()
                }
              )
            } else {
              finishLocationHydration()
            }
          }
        )
      } else {
        // Retry after a short delay
        retry = setTimeout(checkGoogleMaps, 100)
      }
    }

    checkGoogleMaps()
    return () => {
      cancelled = true
      clearTimeout(retry)
    }
  }, [initialLocationParam, isHydratingLocation, finishLocationHydration])

  // Memoize filters to prevent infinite loop
  const activeFavorites = viewingFavorites ? favorites : null
  const searchFilters = useMemo(() => {
    return {
      searchQuery: viewingFavorites ? undefined : searchQuery,
      mapBounds: viewingFavorites ? null : mapBounds,
      minPrice: viewingFavorites ? undefined : minPrice,
      maxPrice: viewingFavorites ? undefined : maxPrice,
      minBeds: viewingFavorites ? undefined : minBeds,
      minBaths: viewingFavorites ? undefined : minBaths,
      propertyTypes: viewingFavorites ? undefined : selectedPropertyTypes,
      includeLand: viewingFavorites ? undefined : includeLand,
      newConstructionOnly: viewingFavorites ? undefined : newConstructionOnly,
      statuses: viewingFavorites ? undefined : selectedStatuses,
      mlsNumber: viewingFavorites ? undefined : mlsNumber,
      listingIds: activeFavorites ? Array.from(activeFavorites) : undefined
    }
  }, [searchQuery, mapBounds, minPrice, maxPrice, minBeds, minBaths, selectedPropertyTypes, includeLand, newConstructionOnly, selectedStatuses, mlsNumber, viewingFavorites, activeFavorites])

  // Pass filters to the hook
  const { listings, loading, total } = useMapDisplay(searchFilters, undefined, {
    skip: isLoading || isHydratingLocation,
    canFetch: searchGate.canFetch,
  })
  const priceDropdownRef = useRef<HTMLDivElement>(null)

  // Set shouldFitFavorites after viewingFavorites changes and listings update
  useEffect(() => {
    if (viewingFavorites && listings.length > 0) {
      setShouldFitFavorites(true)
    }
  }, [viewingFavorites, listings.length])
  const bedsDropdownRef = useRef<HTMLDivElement>(null)
  const bathsDropdownRef = useRef<HTMLDivElement>(null)
  const propertyTypesDropdownRef = useRef<HTMLDivElement>(null)

  // Sync input display with actual price values (for saved searches, etc.)
  useEffect(() => {
    if (minPrice.toString() !== minPriceInput.replace(/[^0-9]/g, ''))
    setMinPriceInput(minPrice === 0 ? '' : minPrice.toString())
  }, [minPrice])

  useEffect(() => {
    if (!!maxPrice && maxPrice.toString() !== maxPriceInput.replace(/[^0-9]/g, ''))
    setMaxPriceInput(maxPrice === null ? '' : maxPrice.toString())
  }, [maxPrice])

  // Debounce price input changes
  useEffect(() => {
    const timer = setTimeout(() => {
      const value = minPriceInput.replace(/[^0-9]/g, '')
      if (value === '') {
        setMinPrice(0)
      } else {
        const numValue = parseInt(value, 10)
        if (numValue > 0) {
          setMinPrice(numValue)
        }
      }
    }, 500)

    return () => clearTimeout(timer)
  }, [minPriceInput])

  useEffect(() => {
    const timer = setTimeout(() => {
      const value = maxPriceInput.replace(/[^0-9]/g, '')
      if (value === '') {
        setMaxPrice(null)
      } else {
        const numValue = parseInt(value, 10)
        if (numValue > 0) {
          setMaxPrice(numValue)
        }
      }
    }, 500)

    return () => clearTimeout(timer)
  }, [maxPriceInput])

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (priceDropdownRef.current && !priceDropdownRef.current.contains(event.target as Node)) {
        setPriceDropdownOpen(false)
      }
      if (bedsDropdownRef.current && !bedsDropdownRef.current.contains(event.target as Node)) {
        setBedsDropdownOpen(false)
      }
      if (bathsDropdownRef.current && !bathsDropdownRef.current.contains(event.target as Node)) {
        setBathsDropdownOpen(false)
      }
      if (propertyTypesDropdownRef.current && !propertyTypesDropdownRef.current.contains(event.target as Node)) {
        setPropertyTypesDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const goToSettings = () => {
    router.push('/settings')
  }

  const bedBathOptions = [1, 2, 3, 4, 5]

  const propertyTypes = [
    { label: 'Residential', value: 'Residential' },
    { label: 'Attached Dwelling', value: 'Attached Dwelling' },
    { label: 'Income Property', value: 'Income Property' },
  ]

  const statuses = [
    { label: 'Active', value: 'Active' },
    { label: 'Pending', value: 'Pending' },
    { label: 'Sold', value: 'Sold' }
  ]

  const toggleStatus = (status: string) => {
    setSelectedStatuses(prev =>
      prev.includes(status)
        ? prev.filter(s => s !== status)
        : [...prev, status]
    )
  }

  const togglePropertyType = (type: string) => {
    setSelectedPropertyTypes(prev =>
      prev.includes(type)
        ? prev.filter(t => t !== type)
        : [...prev, type]
    )
  }

  const handleMapIdle = useCallback((map: google.maps.Map) => {
    const bounds = map.getBounds()
    if (bounds) {
      setViewportBounds(bounds)
      if (!mapInitialized) {
        // First idle event - just mark as initialized, don't show button
        setMapInitialized(true)
      } else if (isApplyingSavedSearch || isApplyingFavorites) {
        // This idle was triggered by our own fitBounds call - clear the flags
        // now that the map has settled, so the button isn't shown
        setIsApplyingSavedSearch(false)
        setIsApplyingFavorites(false)
      } else {
        // Subsequent idle events - user has interacted with map
        setPendingMapBounds(bounds)
        setShowSearchAreaButton(true)
      }
    }
  }, [mapInitialized, isApplyingSavedSearch, isApplyingFavorites])

  const handleSearchThisArea = useCallback(() => {
    // Clear viewing favorites mode
    setViewingFavorites(false)

    if (pendingMapBounds) {
      setMapBounds(pendingMapBounds)
      setShowSearchAreaButton(false)
    }
  }, [pendingMapBounds])

  const handleSelectSearch = useCallback((search: SavedSearch) => {
    // Clear viewing favorites mode
    setViewingFavorites(false)

    // Load search parameters into filter UI
    setSearchQuery(search.searchQuery || '')
    setMinPrice(search.minPrice || 0)
    setMaxPrice(search.maxPrice || null)
    setMinBeds(search.minBeds || null)
    setMinBaths(search.minBaths || null)
    setSelectedPropertyTypes(search.propertyTypes || [
      'Income Property',
      'Residential',
      'Attached Dwelling'
    ])
    setIncludeLand(search.includeLand || false)
    setSelectedStatuses(search.statuses || ['Active'])

    // Hide search area button
    setShowSearchAreaButton(false)
    setPendingMapBounds(null)

    // Handle map bounds if present, otherwise fit the map to the results once loaded
    if (search.bounds) {
      setIsApplyingSavedSearch(true)
      const bounds = new google.maps.LatLngBounds(
        { lat: search.bounds.south, lng: search.bounds.west },
        { lat: search.bounds.north, lng: search.bounds.east }
      )
      setMapBounds(bounds)
      setSavedSearchBounds(bounds)
      setFitListingsStage('idle')
    } else {
      setMapBounds(null)
      setSavedSearchBounds(null)
      setFitListingsStage('waiting')
    }
  }, [])

  // Advance the fit-to-listings fallback: wait for the new fetch to start, then fit once it finishes
  useEffect(() => {
    if (fitListingsStage === 'waiting' && loading) {
      setFitListingsStage('armed')
      setIsApplyingSavedSearch(true)
    } else if (fitListingsStage === 'armed' && !loading && listings.length === 0) {
      // Nothing to fit to - stand down
      setFitListingsStage('idle')
      setIsApplyingSavedSearch(false)
    }
  }, [fitListingsStage, loading, listings.length])

  // Handle saved search URL parameter on mount
  useEffect(() => {
    if (!initialSavedSearchParam || hasLoadedSavedSearch || savedSearches.length === 0) return

    // Find the saved search by ID
    const savedSearch = savedSearches.find(s => s.id === initialSavedSearchParam)
    if (savedSearch) {
      handleSelectSearch(savedSearch)
      setHasLoadedSavedSearch(true)
    }
  }, [initialSavedSearchParam, savedSearches, hasLoadedSavedSearch, handleSelectSearch])

  return (
    <div className='w-full h-full flex-col'>
      <SearchNav />
      <APIProvider apiKey={process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || ''} onError={finishLocationHydration}>
        <div className='pb-10 pt-12 flex flex-col w-[100vw] items-center'>

          <h1 className='w-[90vw] max-w-[1200px] mt-8 font-serif text-3xl font-bold'>
            Homes for Sale in Fort Collins &amp; Northern Colorado
          </h1>
          {/* Auth section */}
          <div className='w-[90vw] max-w-[1200px] mt-4 flex justify-between items-center'>
            <Link href="/search/advanced" className='text-primary hover:underline font-semibold text-sm'>
              Advanced Search
            </Link>
            <div className='flex justify-end flex-1'>
              {user ? (
                <p className='text-sm text-gray-700'>
                  Welcome, {user.firstName} {user.lastName} |{' '}
                  <button
                    onClick={goToSettings}
                    className='text-primary hover:underline cursor-pointer font-semibold'
                  >
                    Settings
                  </button>{' '}|{' '}
                  <button
                    onClick={signOut}
                    className='text-primary hover:underline cursor-pointer font-semibold'
                  >
                    Sign Out
                  </button>
                </p>
              ) : (
                <button
                  onClick={() => setAuthModalOpen(true)}
                  className='cursor-pointer px-3 py-1.5 text-sm border border-gray-300 rounded-md hover:opacity-70 bg-white text-primary transition font-semibold whitespace-nowrap'
                >
                  Sign in / Sign up
                </button>
              )}
            </div>
          </div>

          {/* Search Bar and Filters */}
          <div className='w-[90vw] max-w-[1200px] mt-4 flex flex-col md:flex-row gap-3 items-stretch md:items-center'>
            <PlacesAutocomplete
              onPlaceSelect={(place, location) => {
                if (location) {
                  // Create a 4-mile radius bounds around the selected location
                  // Using Google Maps geometry library to calculate bounds
                  const radiusInMeters = 4 * 1609.34 // 4 miles in meters
                  const center = new google.maps.LatLng(location.lat, location.lng)

                  // Calculate bounds using a circle
                  const circle = new google.maps.Circle({
                    center: center,
                    radius: radiusInMeters
                  })
                  const bounds = circle.getBounds()

                  setMapCenter(location)
                  setMapBounds(bounds)
                  setSearchQuery('') // Clear search query since we're using bounds
                } else {
                  setSearchQuery(place)
                  setMapBounds(null)
                }
                setShowSearchAreaButton(false)
              }}
            />
            <div className='flex gap-2 flex-wrap md:flex-nowrap items-center'>
              {/* Price Filter Dropdown */}
              <div className='relative' ref={priceDropdownRef}>
                <button
                  onClick={() => setPriceDropdownOpen(!priceDropdownOpen)}
                  className='cursor-pointer px-4 py-2 border border-gray-300 rounded-md hover:opacity-70 bg-primary text-slate-50 transition font-semibold whitespace-nowrap'
                >
                  Price
                </button>
                {priceDropdownOpen && (
                  <div className='absolute top-full mt-2 left-0 bg-white border border-gray-300 rounded-md shadow-lg p-4 z-50 w-64'>
                    <div className='mb-4'>
                      <label className='block text-sm font-semibold mb-2 text-gray-700'>
                        Minimum Price
                      </label>
                      <input
                        type='text'
                        value={minPriceInput}
                        onChange={(e) => setMinPriceInput(e.target.value)}
                        placeholder='No Min'
                        className='w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary'
                      />
                    </div>
                    <div>
                      <label className='block text-sm font-semibold mb-2 text-gray-700'>
                        Maximum Price
                      </label>
                      <input
                        type='text'
                        value={maxPriceInput}
                        onChange={(e) => setMaxPriceInput(e.target.value)}
                        placeholder='No Max'
                        className='w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary'
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Beds Filter Dropdown */}
              <div className='relative' ref={bedsDropdownRef}>
                <button
                  onClick={() => setBedsDropdownOpen(!bedsDropdownOpen)}
                  className='cursor-pointer px-4 py-2 border border-gray-300 rounded-md hover:opacity-70 bg-primary text-slate-50 transition font-semibold whitespace-nowrap'
                >
                  Beds
                </button>
                {bedsDropdownOpen && (
                  <div className='absolute top-full mt-2 left-0 bg-white border border-gray-300 rounded-md shadow-lg p-4 z-50 w-48'>
                    <div className='flex flex-col gap-2'>
                      <button
                        onClick={() => {
                          setMinBeds(null)
                          setBedsDropdownOpen(false)
                        }}
                        className={`px-4 py-2 rounded-md transition font-semibold ${
                          minBeds === null
                            ? 'bg-primary text-white'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        Any
                      </button>
                      {bedBathOptions.map((num) => (
                        <button
                          key={num}
                          onClick={() => {
                            setMinBeds(num)
                            setBedsDropdownOpen(false)
                          }}
                          className={`px-4 py-2 rounded-md transition font-semibold ${
                            minBeds === num
                              ? 'bg-primary text-white'
                              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                          }`}
                        >
                          {num}+
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Baths Filter Dropdown */}
              <div className='relative' ref={bathsDropdownRef}>
                <button
                  onClick={() => setBathsDropdownOpen(!bathsDropdownOpen)}
                  className='cursor-pointer px-4 py-2 border border-gray-300 rounded-md hover:opacity-70 bg-primary text-slate-50 transition font-semibold whitespace-nowrap'
                >
                  Baths
                </button>
                {bathsDropdownOpen && (
                  <div className='absolute top-full mt-2 left-0 bg-white border border-gray-300 rounded-md shadow-lg p-4 z-50 w-48'>
                    <div className='flex flex-col gap-2'>
                      <button
                        onClick={() => {
                          setMinBaths(null)
                          setBathsDropdownOpen(false)
                        }}
                        className={`px-4 py-2 rounded-md transition font-semibold ${
                          minBaths === null
                            ? 'bg-primary text-white'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        Any
                      </button>
                      {bedBathOptions.map((num) => (
                        <button
                          key={num}
                          onClick={() => {
                            setMinBaths(num)
                            setBathsDropdownOpen(false)
                          }}
                          className={`px-4 py-2 rounded-md transition font-semibold ${
                            minBaths === num
                              ? 'bg-primary text-white'
                              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                          }`}
                        >
                          {num}+
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              {/* Property Types Filter Dropdown */}
              <div className='relative' ref={propertyTypesDropdownRef}>
                <button
                  onClick={() => setPropertyTypesDropdownOpen(!propertyTypesDropdownOpen)}
                  className='cursor-pointer px-4 py-2 border border-gray-300 rounded-md hover:opacity-70 bg-primary text-slate-50 transition font-semibold whitespace-nowrap'
                >
                  <span className='hidden sm:inline'>Property Types</span>
                  <span className='sm:hidden'>Types</span>
                </button>
                {propertyTypesDropdownOpen && (
                  <div className='absolute top-full mt-2 right-0 bg-white border border-gray-300 rounded-md shadow-lg p-4 z-50 w-64'>
                    <div className='mb-4'>
                      <p className='text-xs font-bold text-gray-500 uppercase mb-2'>Property Types</p>
                      <div className='flex flex-col gap-2'>
                        {propertyTypes.map((type) => (
                          <label
                            key={type.value}
                            className='flex items-center gap-3 px-3 py-2 rounded-md hover:bg-gray-50 cursor-pointer'
                          >
                            <input
                              type='checkbox'
                              checked={selectedPropertyTypes.includes(type.value)}
                              onChange={() => togglePropertyType(type.value)}
                              className='w-4 h-4 accent-primary border-gray-300 rounded cursor-pointer'
                            />
                            <span className='text-sm font-medium text-gray-700'>
                              {type.label}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div className='mb-4 pt-4 border-t border-gray-200'>
                      <label className='flex items-center gap-3 px-3 py-2 rounded-md hover:bg-gray-50 cursor-pointer'>
                        <input
                          type='checkbox'
                          checked={includeLand}
                          onChange={(e) => setIncludeLand(e.target.checked)}
                          className='w-4 h-4 accent-primary border-gray-300 rounded cursor-pointer'
                        />
                        <span className='text-sm font-medium text-gray-700'>
                          Include Land
                        </span>
                      </label>
                      {/* New Construction Label */}
                      {/* <label className='flex items-center gap-3 px-3 py-2 rounded-md hover:bg-gray-50 cursor-pointer'>
                        <input
                          type='checkbox'
                          checked={newConstructionOnly}
                          onChange={(e) => setNewConstructionOnly(e.target.checked)}
                          className='w-4 h-4 accent-primary border-gray-300 rounded cursor-pointer'
                        />
                        <span className='text-sm font-medium text-gray-700'>
                          New Construction Only
                        </span>
                      </label> */}
                    </div>

                    <div className='mb-4 pt-4 border-t border-gray-200'>
                      <p className='text-xs font-bold text-gray-500 uppercase mb-2'>Status</p>
                      <div className='flex flex-col gap-2'>
                        {statuses.map((status) => (
                          <label
                            key={status.value}
                            className='flex items-center gap-3 px-3 py-2 rounded-md hover:bg-gray-50 cursor-pointer'
                          >
                            <input
                              type='checkbox'
                              checked={selectedStatuses.includes(status.value)}
                              onChange={() => toggleStatus(status.value)}
                              className='w-4 h-4 accent-primary border-gray-300 rounded cursor-pointer'
                            />
                            <span className='text-sm font-medium text-gray-700'>
                              {status.label}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div className='mb-4 pt-4 border-t border-gray-200'>
                      <p className='text-xs font-bold text-gray-500 uppercase mb-2'>MLS Number</p>
                      <input
                        type='text'
                        value={mlsNumber}
                        onChange={(e) => setMlsNumber(e.target.value)}
                        placeholder='Enter MLS #'
                        className='w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent'
                      />
                    </div>

                    <button
                      onClick={() => {
                        setSelectedPropertyTypes([])
                        setIncludeLand(false)
                        setNewConstructionOnly(false)
                        setSelectedStatuses(['Active'])
                        setMlsNumber('')
                      }}
                      className='w-full px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition font-semibold text-sm'
                    >
                      Reset Filters
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Saved Searches and View Favorites Links */}
          {user && (
            <div className='flex justify-between pt-2 w-[90vw] max-w-[1200px]'>
              <button
                  onClick={() => searchFilters && saveSearch({ ...searchFilters, mapBounds: searchFilters.mapBounds ?? viewportBounds })}
                  disabled={saveSearchState !== 'idle' || !searchFilters}
                  className='text-primary text-sm hover:underline cursor-pointer font-semibold disabled:opacity-50'
                >
                  {saveSearchState === 'idle' && 'Save Search'}
                  {saveSearchState === 'saving' && 'Saving...'}
                  {saveSearchState === 'saved' && 'Saved!'}
                </button>
              <div className='flex items-center justify-end gap-1 md:gap-4'>
                {savedSearches.length > 0 && (
                  <button
                    onClick={() => setSavedSearchesModalOpen(true)}
                    className='text-sm text-primary hover:underline cursor-pointer font-semibold whitespace-nowrap'
                  >
                    Saved Searches ({savedSearches.length})
                  </button>
                )}
                {favorites.size > 0 && (
                  <button
                    onClick={() => {
                      const newValue = !viewingFavorites
                      if (newValue) {
                        setIsApplyingFavorites(true)
                        // Clear all filters when viewing favorites
                        setSearchQuery('')
                        setMinPrice(0)
                        setMinPriceInput('')
                        setMaxPrice(null)
                        setMaxPriceInput('')
                        setMinBeds(null)
                        setMinBaths(null)
                        setSelectedPropertyTypes([
                          'Income Property',
                          'Residential',
                          'Attached Dwelling'
                        ])
                        setIncludeLand(false)
                        setSelectedStatuses(['Active'])
                        setMapBounds(null)
                      }
                      setViewingFavorites(newValue)
                    }}
                    className='text-sm text-primary hover:underline cursor-pointer font-semibold whitespace-nowrap'
                  >
                    {viewingFavorites ? 'View All Listings' : `View Favorites (${favorites.size})`}
                  </button>
                )}
              </div>
            </div>
          )}

          <p role='status' className='w-[90vw] max-w-[1200px] mt-4 min-h-5 text-sm text-gray-600'>
            {!loading && total !== null && `${total.toLocaleString()} results in this area`}
          </p>
          <div className={`flex flex-col md:flex-row w-[90vw] max-w-[1200px] mt-2 mb-8 transition-opacity ${loading ? 'opacity-70' : 'opacity-100'}`}>
            <div className='w-full lg:w-[65%] h-[600px] relative'>
              <Map
                key={`${mapCenter.lat}-${mapCenter.lng}`}
                defaultCenter={mapCenter}
                defaultZoom={12}
                gestureHandling={'greedy'}
                disableDefaultUI={false}
                zoomControl={true}
                mapId='property-map'
              >
                <MapEventHandler onIdle={handleMapIdle} />
                <MapBoundsHandler
                  listings={listings}
                  shouldFit={shouldFitFavorites || (fitListingsStage === 'armed' && !loading)}
                  onBoundsApplied={() => {
                    setShouldFitFavorites(false)
                    setFitListingsStage('idle')
                  }}
                />
                <SavedSearchBoundsHandler
                  bounds={savedSearchBounds}
                  onBoundsApplied={() => setSavedSearchBounds(null)}
                />
                {listings.map((listing) => (
                  <ListingMarker key={listing.ListingKey} listing={listing} />
                ))}
              </Map>
              {showSearchAreaButton && (
                <button
                  onClick={handleSearchThisArea}
                  className='absolute top-4 left-1/2 transform -translate-x-1/2 bg-white text-primary md:px-4 md:py-2 px-2 py-1 cursor-pointer rounded-full shadow-lg hover:shadow-xl transition-shadow font-semibold border border-primary z-10 text-sm md:text-base'
                >
                  Search this area
                </button>
              )}
            </div>
            
            <div className='w-full lg:w-[35%] md:pl-4 flex flex-col gap-2 mt-6 md:mt-0 max-h-[600px] overflow-y-scroll'>
            {loading ? (
              <p className='text-gray-500 text-center py-8'>Loading listings...</p>
            ) : listings.length === 0 ? (
              <p>No results found</p>
            ) : (<>
              {listings.map((listing) => <ListingTile key={listing.ListingKey} listing={listing} /> )}
            </>)}
            </div>
          </div>
          <Footer />
        </div>
      </APIProvider>

      <SavedSearchesModal
        isOpen={savedSearchesModalOpen}
        onClose={() => setSavedSearchesModalOpen(false)}
        onSelectSearch={handleSelectSearch}
      />
      <AuthModal
        key={searchGate.locked ? 'locked' : 'dismissible'}
        isOpen={!isLoading && !user && (authModalOpen || searchGate.promptOpen || searchGate.locked)}
        initialSignUp={searchGate.promptOpen || searchGate.locked}
        dismissible={!searchGate.locked}
        onClose={() => {
          setAuthModalOpen(false)
          searchGate.dismissPrompt()
        }}
      />
    </div>
  )
}

export default Search
