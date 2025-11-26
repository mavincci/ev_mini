import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FaSearch,
  FaFilter,
  FaStar,
  FaMapMarkerAlt,
  FaTimes,
  FaCarBattery,
  FaChargingStation,
  FaBolt,
  FaList,
  FaPhone,
  FaQrcode,
} from 'react-icons/fa';
import api from '../services/api';

const Home = () => {
  const mapRef = useRef(null);
  const [map, setMap] = useState(null);
  const [stations, setStations] = useState([]);
  const [filteredStations, setFilteredStations] = useState([]);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({ connectorType: '', chargeMode: '', power: 0, availability: '' });
  const [showFilters, setShowFilters] = useState(false);
  const [showList, setShowList] = useState(false);
  const [mapError, setMapError] = useState(null);
  const [selectedStation, setSelectedStation] = useState(null);
  const [selectedGun, setSelectedGun] = useState(null);
  const [activeTab, setActiveTab] = useState('stationInfo');
  const [favorites, setFavorites] = useState([]);
  const [searchHistory, setSearchHistory] = useState([]);
  const [evseStatuses, setEvseStatuses] = useState([]);
  const [connectorTypes, setConnectorTypes] = useState([]);
  const [chargeModes, setChargeModes] = useState([]);
  const [isUserLoggedIn, setIsUserLoggedIn] = useState(true);

  // Map API statuses to internal statuses
  const statusMapping = {
    ACTIVE: 'available',
    INACTIVE: 'occupied',
    MAINTENANCE: 'maintenance',
  };

  const reverseStatusMapping = Object.fromEntries(
    Object.entries(statusMapping).map(([apiStatus, internalStatus]) => [internalStatus, apiStatus])
  );

  const filterCount = Object.values(filters).filter((val) => val && val !== 0).length;

  useEffect(() => {
    const initializeMap = async () => {
      // Grandmaster move: Clean, robust error handling and map initialization logic
      if (window.googleMapsLoadError) {
        setMapError('Failed to load Google Maps API. Please check your API key.');
        return;
      }
      if (!window.google || !window.google.maps || !mapRef.current) {
        setMapError('Google Maps API not available. Please try again later.');
        return;
      }

      if (mapRef.current._googleMapInstance) {
        setMap(mapRef.current._googleMapInstance);
        window.google.maps.event.trigger(mapRef.current._googleMapInstance, 'resize');
        return;
      }

      try {
        const googleMap = new window.google.maps.Map(mapRef.current, {
          center: { lat: 9.0, lng: 38.74 },
          zoom: 13,
          mapId: 'YOUR_MAP_ID',
          disableDefaultUI: false,
          gestureHandling: 'greedy',
          styles: [
            { featureType: 'poi', stylers: [{ visibility: 'simplified' }] },
            { featureType: 'road', elementType: 'geometry', stylers: [{ lightness: 100 }, { visibility: 'simplified' }] },
            { featureType: 'water', stylers: [{ color: '#D1FAFF' }] },
          ],
        });
        setMap(googleMap);
        mapRef.current._googleMapInstance = googleMap;

        const checkAuth = async () => {
          try {
            await api.get('/auth/check');
          } catch (error) {
            if (error.response?.status === 403) {
              setIsUserLoggedIn(false);
            } else {
              console.error('Authentication check failed:', error);
            }
          }
        };
        await checkAuth();

        if (isUserLoggedIn) {
          const [statusResponse, connectorResponse, modeResponse, siteResponse] = await Promise.allSettled([
            api.get('/charging/evse/status_values'),
            api.get('/charging/connectors/connector_types'),
            api.get('/charging/connectors/charge_modes'),
            api.get('/charging/sites/get_all'),
          ]);

          const fetchedStatuses = statusResponse.value?.data?.body || ['ACTIVE', 'INACTIVE', 'MAINTENANCE'];
          setEvseStatuses(fetchedStatuses);

          const fetchedConnectorTypes = connectorResponse.value?.data?.body || ['TYPE1', 'TYPE2', 'CCS', 'CHADEMO', 'GB_T', 'NACS'];
          setConnectorTypes(fetchedConnectorTypes);

          const fetchedChargeModes = modeResponse.value?.data?.body || ['AC', 'DC'];
          setChargeModes(fetchedChargeModes);

          let fetchedStations = [];
          if (siteResponse.status === 'fulfilled' && siteResponse.value?.data?.statusCode === 201 && Array.isArray(siteResponse.value?.data?.body?.items)) {
            const stationsData = siteResponse.value.data.body.items;
            const stationsWithDetails = await Promise.all(
              stationsData.map(async (item) => {
                const lat = Number(item.latitude);
                const lng = Number(item.longitude);
                const validLat = lat >= -90 && lat <= 90 ? lat : 9.0;
                const validLng = lng >= -180 && lng <= 180 ? lng : 38.74;

                const pricingParts = [];
                if (item.acPricing) pricingParts.push(`AC: ${item.acPricing.energyKwh} ETB/kWh`);
                if (item.dcPricing) pricingParts.push(`DC: ${item.dcPricing.energyKwh} ETB/kWh`);
                const pricingString = pricingParts.length ? pricingParts.join(', ') : 'Pricing not available';

                let guns = [];
                try {
                  const devicesResponse = await api.get(`/charging/sites/devices/${item.id}`);
                  if (devicesResponse.data.statusCode === 200 && Array.isArray(devicesResponse.data.body)) {
                    const evses = devicesResponse.data.body;
                    guns = await Promise.all(
                      evses.map(async (evse) => {
                        try {
                          const connectorsResponse = await api.get(`/charging/evse/connectors/${evse.id}`);
                          if (connectorsResponse.data.statusCode === 200 && Array.isArray(connectorsResponse.data.body)) {
                            return connectorsResponse.data.body.map((connector) => ({
                              id: connector.id,
                              type: connector.chargeMode || 'DC',
                              power: connector.maxPowerKw || 50,
                              status: statusMapping[evse.status] || 'available',
                              connector: connector.connectorType || 'CCS2',
                            }));
                          }
                        } catch (error) {
                          console.error(`Failed to fetch connectors for EVSE ${evse.id}:`, error);
                        }
                        return [];
                      })
                    ).then((results) => results.flat());
                  }
                } catch (error) {
                  console.error(`Failed to fetch devices for site ${item.id}:`, error);
                }

                return {
                  id: item.id,
                  name: item.name || 'Unknown Station',
                  lat: validLat,
                  lng: validLng,
                  address: item.address || 'No address provided',
                  hours: item.hours || 'N/A',
                  contact: item.contact || 'N/A',
                  pricing: pricingString,
                  facilities: item.facilities || [],
                  image: `https://placehold.co/400x250/E0F2F1/047857?text=${encodeURIComponent(item.name || 'Station')}`,
                  guns,
                  distance: item.distance || 0,
                };
              })
            );
            fetchedStations = stationsWithDetails;
          }

          setStations(fetchedStations);
          setFilteredStations(fetchedStations);

          const markers = fetchedStations.map((station) => {
            const marker = new window.google.maps.marker.AdvancedMarkerElement({
              position: { lat: station.lat, lng: station.lng },
              map: googleMap,
              title: station.name,
              content: new window.google.maps.marker.PinElement({
                background: '#10B981',
                borderColor: '#059669',
                glyphColor: 'white',
              }).element,
            });
            marker.addListener('click', () => {
              setSelectedStation(station);
              setSelectedGun(null);
              setActiveTab('stationInfo');
            });
            return marker;
          });
          mapRef.current._googleMapMarkers = markers;
        }

        const savedFavorites = JSON.parse(localStorage.getItem('favorites') || '[]');
        setFavorites(savedFavorites);

        if (navigator.geolocation) {
          navigator.geolocation.getCurrentPosition(
            (position) => {
              const pos = { lat: position.coords.latitude, lng: position.coords.longitude };
              googleMap.setCenter(pos);
              new window.google.maps.marker.AdvancedMarkerElement({
                position: pos,
                map: googleMap,
                title: 'Your Location',
                content: new window.google.maps.marker.PinElement({
                  background: '#3B82F6',
                  borderColor: '#2563EB',
                  glyphColor: 'white',
                }).element,
              });
            },
            (error) => {
              console.error('Geolocation error:', error);
              setMapError('Unable to retrieve your location. Please enable location services.');
            }
          );
        }
      } catch (error) {
        setMapError('Failed to initialize map: ' + error.message);
      }
    };

    if (window.googleMapsLoaded) {
      initializeMap();
    } else {
      window.addEventListener('googleMapsLoaded', initializeMap);
      return () => window.removeEventListener('googleMapsLoaded', initializeMap);
    }
  }, [isUserLoggedIn]);

  const handleSearch = (e) => {
    const query = e.target.value.toLowerCase();
    setSearch(query);
    setSearchHistory((prev) => [...new Set([query, ...prev.filter((item) => item !== query)])].slice(0, 5));
    applyFilters(query, filters);
  };

  const handleFilterChange = (name, value) => {
    const newFilters = { ...filters, [name]: value };
    setFilters(newFilters);
    applyFilters(search, newFilters);
  };

  const applyFilters = (currentSearch = search, currentFilters = filters) => {
    const searchLower = currentSearch.toLowerCase();
    const filtered = stations.filter((station) => {
      const matchesSearch =
        station.name.toLowerCase().includes(searchLower) ||
        station.address.toLowerCase().includes(searchLower);

      const connectorTypeMatch =
        !currentFilters.connectorType || (station.guns && station.guns.some((gun) => gun.connector === currentFilters.connectorType));
      const chargeModeMatch =
        !currentFilters.chargeMode || (station.guns && station.guns.some((gun) => gun.type === currentFilters.chargeMode));
      const powerMatch =
        currentFilters.power === 0 || (station.guns && station.guns.some((gun) => gun.power >= currentFilters.power));
      const availabilityMatch =
        !currentFilters.availability || (station.guns && station.guns.some((gun) => gun.status === currentFilters.availability));
      return matchesSearch && connectorTypeMatch && chargeModeMatch && powerMatch && availabilityMatch;
    });
    setFilteredStations(filtered);

    if (map && mapRef.current && mapRef.current._googleMapMarkers) {
      const currentStationIds = new Set(filtered.map((s) => s.id));
      mapRef.current._googleMapMarkers.forEach((marker) => {
        const markerStation = stations.find((s) => s.name === marker.title);
        if (markerStation) {
          marker.map = currentStationIds.has(markerStation.id) ? map : null;
        }
      });
    }
  };

  const toggleFilters = () => setShowFilters(!showFilters);
  const toggleView = () => {
    setSelectedStation(null);
    setSelectedGun(null);
    setShowList(!showList);
    if (!showList && map) {
      setTimeout(() => {
        window.google.maps.event.trigger(map, 'resize');
        map.setCenter(map.getCenter());
      }, 0);
    }
  };
  const clearFilters = () => {
    const newFilters = { connectorType: '', chargeMode: '', power: 0, availability: '' };
    setFilters(newFilters);
    applyFilters(search, newFilters);
  };

  const toggleFavorite = (stationId) => {
    setFavorites((prev) => {
      const updated = prev.includes(stationId)
        ? prev.filter((id) => id !== stationId)
        : [...prev, stationId];
      localStorage.setItem('favorites', JSON.stringify(updated));
      return updated;
    });
  };

  const showGunDetails = (gun, station) => {
    setSelectedGun(gun);
    setSelectedStation(station);
    setActiveTab('chargingGuns');
  };

  const startCharging = (gun, station) => {
    if (gun.status !== 'available') {
      alert('Connector is not available. Please select an available one.');
      return;
    }
    window.location.hash = `/qr-scan?siteId=${station.id}&gunId=${gun.id}`;
  };

  return (
    <div className="flex flex-col h-full bg-gradient-to-br from-slate-50 via-white to-gray-100 font-sans text-slate-950">
      {/* Top Search and Filter Bar */}
     <motion.div
    className="sticky top-0 z-20 p-4 sm:p-6 shadow-xl border-b"
    style={{
        backgroundColor: "#8DC63F",      // Lemon Green
        borderColor: "#8DC63F",
        backdropFilter: "blur(10px)",
    }}
    initial={{ y: -100, opacity: 0 }}
    animate={{ y: 0, opacity: 1 }}
    transition={{ type: "spring", stiffness: 120, damping: 20 }}
>
    <div className="flex items-center space-x-4 max-w-7xl mx-auto">
        <div className="relative flex-1">
            <FaSearch
                className="absolute left-4 top-1/2 -translate-y-1/2"
                style={{ color: "#231F20" }} // Black text
            />
            <input
                type="text"
                value={search}
                onChange={handleSearch}
                placeholder="Search services, packages, or information..."
                className="w-full pl-12 pr-6 py-3 rounded-full shadow-sm focus:outline-none transition-all duration-300 hover:shadow-md"
                style={{
                    backgroundColor: "#FFFFFF",
                    border: "1px solid #F4F4F4",
                    color: "#231F20",
                }}
            />
        </div>

        <motion.button
            onClick={toggleFilters}
            className="relative p-3 rounded-full shadow-md transition-all duration-300"
            style={{
                background:
                    filterCount > 0
                        ? "linear-gradient(to right, #8DC63F, #A7D86C)"
                        : "#FFFFFF",
                color: filterCount > 0 ? "#231F20" : "#231F20",
                border: filterCount > 0 ? "none" : "1px solid #F4F4F4",
            }}
            aria-expanded={showFilters}
            aria-controls="filter-panel"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
        >
            <FaFilter className="text-lg" />
            {filterCount > 0 && (
                <motion.span
                    className="absolute -top-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold border-2 border-white"
                    style={{ backgroundColor: "#0072BC" }} // Dark Blue
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 500 }}
                >
                    {filterCount}
                </motion.span>
            )}
        </motion.button>
    </div>

    {/* Recent Searches */}
    {search && searchHistory.length > 0 && (
        <motion.div
            className="mt-4 max-w-7xl mx-auto flex flex-wrap gap-2 text-sm"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
        >
            <span className="font-medium" style={{ color: "#231F20" }}>
                Recent searches:
            </span>

            {searchHistory.map((item, index) => (
                <motion.span
                    key={index}
                    onClick={() => {
                        setSearch(item);
                        applyFilters(item, filters);
                    }}
                    className="rounded-full px-3 py-1.5 cursor-pointer transition-colors text-sm"
                    style={{
                        backgroundColor: "#F4F4F4",
                        color: "#231F20",
                    }}
                    whileHover={{
                        scale: 1.05,
                        backgroundColor: "#8DC63F",
                        color: "#FFFFFF",
                    }}
                    whileTap={{ scale: 0.95 }}
                >
                    {item}
                </motion.span>
            ))}
        </motion.div>
    )}
</motion.div>


      {/* Filter Panel Modal */}
      <AnimatePresence>
        {showFilters && (
          <motion.div
            id="filter-panel"
            className="fixed inset-0 z-40 flex items-start justify-center p-4 sm:p-8 overflow-y-auto"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="w-full max-w-2xl bg-white p-6 rounded-3xl shadow-2xl border border-gray-100 mt-16 lg:mt-24"
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 50, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 120, damping: 20 }}
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-slate-950">Advanced Filters</h3>
                <button
                  onClick={toggleFilters}
                  className="p-2 rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors"
                >
                  <FaTimes />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="connectorType" className="block text-sm font-medium text-gray-600 mb-1">
                    Connector Type
                  </label>
                  <select
                    id="connectorType"
                    value={filters.connectorType}
                    onChange={(e) => handleFilterChange('connectorType', e.target.value)}
                    className="w-full p-3 border border-gray-200 rounded-lg bg-gray-50 shadow-inner focus:outline-none focus:ring-2 focus:ring-lime-300 text-sm"
                  >
                    <option value="">All Types</option>
                    {connectorTypes.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="chargeMode" className="block text-sm font-medium text-gray-600 mb-1">
                    Charge Mode
                  </label>
                  <select
                    id="chargeMode"
                    value={filters.chargeMode}
                    onChange={(e) => handleFilterChange('chargeMode', e.target.value)}
                    className="w-full p-3 border border-gray-200 rounded-lg bg-gray-50 shadow-inner focus:outline-none focus:ring-2 focus:ring-lime-300 text-sm"
                  >
                    <option value="">All Modes</option>
                    {chargeModes.map((mode) => (
                      <option key={mode} value={mode}>
                        {mode}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="powerRange" className="block text-sm font-medium text-gray-600 mb-1">
                    Minimum Power: <span className="font-bold text-slate-950">{filters.power} kW</span>
                  </label>
                  <input
                    id="powerRange"
                    type="range"
                    min="0"
                    max="600"
                    step="10"
                    value={filters.power}
                    onChange={(e) => handleFilterChange('power', parseInt(e.target.value))}
                    className="w-full h-2 bg-gray-200 rounded-lg cursor-pointer accent-lime-300"
                  />
                </div>
                <div>
                  <label htmlFor="availability" className="block text-sm font-medium text-gray-600 mb-1">
                    Availability
                  </label>
                  <select
                    id="availability"
                    value={filters.availability}
                    onChange={(e) => handleFilterChange('availability', e.target.value)}
                    className="w-full p-3 border border-gray-200 rounded-lg bg-gray-50 shadow-inner focus:outline-none focus:ring-2 focus:ring-lime-300 text-sm"
                  >
                    <option value="">All Statuses</option>
                    {evseStatuses.map((status) => (
                      <option key={status} value={statusMapping[status] || status.toLowerCase()}>
                        {status.charAt(0) + status.slice(1).toLowerCase()}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="flex justify-end mt-6 space-x-3">
                <button
                  onClick={clearFilters}
                  className="px-6 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm font-semibold"
                >
                  Clear
                </button>
                <button
                  onClick={toggleFilters}
                  className="px-6 py-3 bg-gradient-to-r from-lime-300 to-lime-200 text-slate-950 rounded-lg hover:from-lime-400 hover:to-lime-300 transition-colors text-sm font-semibold shadow-md"
                >
                  Apply
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div
  className={`relative flex-1 overflow-hidden transition-all duration-300 
    ${showList 
      ? "m-4 rounded-3xl shadow-2xl border border-gray-200 bg-white" 
      : "m-0 rounded-none shadow-none border-none bg-transparent"
    }
  `}
>

        {mapError ? (
          <motion.div
            className="flex flex-col items-center justify-center h-full text-center text-gray-700 bg-gray-50 rounded-3xl p-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <p className="text-lg font-semibold mb-4">{mapError}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-6 py-3 bg-gradient-to-r from-lime-300 to-lime-200 text-slate-950 rounded-lg shadow-md hover:from-lime-400 hover:to-lime-300 transition-colors text-sm font-semibold"
            >
              Retry Loading Map
            </button>
          </motion.div>
        ) : (
          <>
            {/* Map Container */}
            <div
              ref={mapRef}
              className={`absolute inset-0 transition-opacity duration-300 ${
                showList ? 'opacity-0 pointer-events-none' : 'opacity-100'
              }`}
              role="region"
              aria-label="Map of charging stations"
            />

            {/* Station List View */}
            <AnimatePresence>
              {showList && (
                <motion.div
                  className="absolute inset-0 p-6 space-y-4 overflow-y-auto bg-gray-50 scrollbar-thin scrollbar-thumb-lime-300 scrollbar-track-gray-100"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.3 }}
                >
                  {filteredStations.length ? (
                    filteredStations.map((station) => (
                      <motion.div
                        key={station.id}
                        className="bg-white p-5 rounded-2xl shadow-md border border-gray-200 flex flex-col sm:flex-row justify-between sm:items-center cursor-pointer hover:shadow-lg transition-all duration-200"
                        onClick={() => {
                          setSelectedStation(station);
                          setSelectedGun(null);
                          setActiveTab('stationInfo');
                        }}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <div>
                          <h3 className="font-bold text-xl text-slate-950 mb-2">{station.name}</h3>
                          <p className="text-sm text-gray-600 mb-1 flex items-center">
                            <FaMapMarkerAlt className="mr-2 text-lime-300" />
                            <span className="font-medium">{station.address}</span>
                          </p>
                          <p className="text-sm text-gray-600 mb-1 flex items-center">
                            <FaChargingStation className="mr-2 text-lime-300" />
                            <span
                              className={`font-semibold ${
                                station.guns.some((gun) => gun.status === 'available')
                                  ? 'text-lime-600'
                                  : 'text-orange-600'
                              }`}
                            >
                              {station.guns.some((gun) => gun.status === 'available')
                                ? 'Available'
                                : 'No connectors available'}
                            </span>
                          </p>
                        </div>
                        <div className="flex items-center space-x-4 mt-4 sm:mt-0">
                          <p className="text-lg font-bold text-slate-950">{station.pricing.split(',')[0] || 'N/A'}</p>
                          <motion.button
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleFavorite(station.id);
                            }}
                            className="text-lg p-3 rounded-full hover:bg-gray-100 transition-colors"
                            aria-label={favorites.includes(station.id) ? 'Remove from favorites' : 'Add to favorites'}
                            whileTap={{ scale: 0.9 }}
                          >
                            <FaStar className={favorites.includes(station.id) ? 'text-amber-400' : 'text-gray-300'} />
                          </motion.button>
                        </div>
                      </motion.div>
                    ))
                  ) : (
                    <div className="text-center py-10 text-gray-600 text-base">
                      <p>No charging stations match your criteria.</p>
                      {isUserLoggedIn ? (
                        <button
                          onClick={clearFilters}
                          className="mt-4 px-6 py-3 bg-lime-100 text-lime-700 rounded-lg hover:bg-lime-200 transition-colors text-sm font-semibold"
                        >
                          Clear Filters
                        </button>
                      ) : (
                        <p className="mt-4 text-sm">
                          Please <a href="/login" className="text-lime-600 hover:underline">log in</a> to view charging stations.
                        </p>
                      )}
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </>
        )}
      </div>

      {/* Toggle Map/List View Button */}
      <motion.button
        onClick={toggleView}
        className="fixed bottom-30 left-1/2 -translate-x-1/2 z-10 px-6 py-3 bg-gradient-to-r from-lime-300 to-lime-200 text-slate-950 rounded-full text-sm font-bold shadow-lg hover:from-lime-400 hover:to-lime-300 transition-colors flex items-center space-x-2"
        aria-label={showList ? 'Switch to map view' : 'Switch to list view'}
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 120, damping: 20, delay: 0.5 }}
      >
        {showList ? (
          <>
            <FaMapMarkerAlt className="text-base" /> <span>Show Map</span>
          </>
        ) : (
          <>
            <FaList className="text-base" /> <span>Show List</span>
          </>
        )}
      </motion.button>

      {/* Station Details Modal */}
      <AnimatePresence>
        {selectedStation && !selectedGun && (
         <motion.div
            className="border border-slate-300 max-h-[80vh] mx-auto p-6 fixed inset-x-0 bottom-0 bg-white lg:max-h-[90vh] lg:mb-6 my-auto lg:max-w-[80%] rounded-t-3xl shadow-2xl z-60 overflow-y-auto max-w-4xl scrollbar-thin scrollbar-thumb-lime-300 scrollbar-track-gray-100"
            // style={{ paddingBottom: 'env(safe-area-inset-bottom, 70px)' }}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          >
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-slate-950">{selectedStation.name}</h2>
              <button
                onClick={() => setSelectedStation(null)}
                className="p-3 rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors"
                aria-label="Close station details"
              >
                <FaTimes className="text-lg" />
              </button>
            </div>
            <div className="rounded-xl overflow-hidden mb-6 shadow-md border border-gray-100">
              <img
                src={selectedStation.image}
                alt={`Image of ${selectedStation.name}`}
                className="w-full h-48 object-cover"
              />
            </div>

            <div className="flex bg-gray-100 rounded-xl p-1 mb-6">
              <button
                onClick={() => setActiveTab('stationInfo')}
                className={`flex-1 px-4 py-2 rounded-lg font-semibold text-sm transition-colors ${
                  activeTab === 'stationInfo' ? 'bg-gradient-to-r from-lime-300 to-lime-200 text-slate-950 shadow' : 'text-gray-700'
                }`}
              >
                Info
              </button>
              <button
                onClick={() => setActiveTab('chargingGuns')}
                className={`flex-1 px-4 py-2 rounded-lg font-semibold text-sm transition-colors ${
                  activeTab === 'chargingGuns' ? 'bg-gradient-to-r from-lime-300 to-lime-200 text-slate-950 shadow' : 'text-gray-700'
                }`}
              >
                Connectors
              </button>
            </div>

            <div className="py-3">
              {activeTab === 'stationInfo' && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-4 text-gray-700 text-base"
                >
                  <p className="flex items-center">
                    <FaMapMarkerAlt className="mr-3 text-lime-300" />
                    <span className="font-semibold text-slate-950">{selectedStation.address}</span>
                  </p>
                  <p className="flex items-center">
                    <FaStar className="mr-3 text-lime-300" />
                    <span className="font-semibold text-slate-950">Distance: {selectedStation.distance} km</span>
                  </p>
                  <p className="flex items-center">
                    <FaTimes className="mr-3 text-lime-300" />
                    <span className="font-semibold text-slate-950">Hours: {selectedStation.hours}</span>
                  </p>
                  <p className="flex items-center">
                    <FaPhone className="mr-3 text-lime-300" />
                    <span className="font-semibold text-slate-950">Contact: {selectedStation.contact}</span>
                  </p>
                  <p className="flex items-center">
                    <FaCarBattery className="mr-3 text-lime-300" />
                    <span className="font-semibold text-slate-950">Pricing: {selectedStation.pricing}</span>
                  </p>
                  <p className="flex items-center">
                    <FaChargingStation className="mr-3 text-lime-300" />
                    <span className="font-semibold text-slate-950">
                      Facilities: {selectedStation.facilities.length ? selectedStation.facilities.join(', ') : 'None'}
                    </span>
                  </p>
                </motion.div>
              )}
              {activeTab === 'chargingGuns' && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-4"
                >
                  {selectedStation.guns.length > 0 ? (
                    <ul className="space-y-4">
                      {selectedStation.guns.map((gun) => (
                        <li
                          key={gun.id}
                          className={`p-4 rounded-xl shadow-sm border ${
                            gun.status === 'available' ? 'border-lime-200 bg-lime-50' : 'border-orange-200 bg-orange-50'
                          } flex justify-between items-center cursor-pointer hover:shadow-md transition-all duration-200`}
                          onClick={() => showGunDetails(gun, selectedStation)}
                        >
                          <div>
                            <p className="font-semibold text-lg text-slate-950">
                              Connector {gun.id}{' '}
                              <span className="text-sm font-normal text-gray-600">
                                ({gun.connector}, {gun.power} kW)
                              </span>
                            </p>
                            <p
                              className={`text-sm font-medium mt-1 ${
                                gun.status === 'available' ? 'text-lime-600' : 'text-orange-600'
                              }`}
                            >
                              Status:{' '}
                              {reverseStatusMapping[gun.status] ||
                                gun.status.charAt(0).toUpperCase() + gun.status.slice(1)}
                            </p>
                          </div>
                          <FaBolt className="text-2xl text-lime-300" />
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-center text-gray-600 py-6 text-base">
                      No connectors listed for this station.
                    </p>
                  )}
                </motion.div>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-3 mt-6">
              <button
                onClick={() => toggleFavorite(selectedStation.id)}
                className="flex-1 px-6 py-3 bg-amber-400 text-white rounded-xl text-sm font-semibold shadow-md hover:bg-amber-500 transition-colors flex items-center justify-center"
              >
                <FaStar
                  className={`mr-2 ${favorites.includes(selectedStation.id) ? 'text-white' : 'text-amber-200'}`}
                />
                {favorites.includes(selectedStation.id) ? 'Favorited' : 'Add to Favorites'}
              </button>
              <a
                href={`tel:${selectedStation.contact}`}
                className="flex-1 px-6 py-3 bg-gray-200 text-gray-700 rounded-xl text-sm font-semibold hover:bg-gray-300 transition-colors flex items-center justify-center"
              >
                <FaPhone className="mr-2" /> Call
              </a>
              <a
                href={`http://maps.google.com/maps?q=${selectedStation.lat},${selectedStation.lng}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 px-6 py-3 bg-gradient-to-r from-lime-300 to-lime-200 text-slate-950 rounded-xl text-sm font-semibold shadow-md hover:from-lime-400 hover:to-lime-300 transition-colors flex items-center justify-center"
              >
                <FaMapMarkerAlt className="mr-2" /> Navigate
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Connector Details Modal */}
      <AnimatePresence>
        {selectedGun && selectedStation && (
          <motion.div
           className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white p-6 pt-8 rounded-3xl shadow-2xl z-60 max-h-[85vh] overflow-y-auto max-w-4xl w-full scrollbar-thin scrollbar-thumb-lime-300 scrollbar-track-gray-100"

            // style={{ paddingBottom: 'env(safe-area-inset-bottom, 70px)' }}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          >
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-slate-950">
                {selectedStation.name} - Connector {selectedGun.id}
              </h2>
              <button
                onClick={() => setSelectedGun(null)}
                className="p-3 rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors"
                aria-label="Close connector details"
              >
                <FaTimes className="text-lg" />
              </button>
            </div>
            <div className="space-y-4 text-gray-700 text-base">
              <p className="flex items-center">
                <FaChargingStation className="mr-3 text-lime-300" />
                <span className="font-semibold text-slate-950">Charge Mode: {selectedGun.type}</span>
              </p>
              <p className="flex items-center">
                <FaBolt className="mr-3 text-lime-300" />
                <span className="font-semibold text-slate-950">Power: {selectedGun.power} kW</span>
              </p>
              <p className="flex items-center">
                <FaCarBattery className="mr-3 text-lime-300" />
                <span
                  className={`font-semibold text-slate-950 ${
                    selectedGun.status === 'available' ? 'text-lime-600' : 'text-orange-600'
                  }`}
                >
                  Status:{' '}
                  {reverseStatusMapping[selectedGun.status] ||
                    selectedGun.status.charAt(0).toUpperCase() + selectedGun.status.slice(1)}
                </span>
              </p>
              <p className="flex items-center">
                <FaStar className="mr-3 text-lime-300" />
                <span className="font-semibold text-slate-950">Connector Type: {selectedGun.connector}</span>
              </p>
              <p className="flex items-center">
                <FaCarBattery className="mr-3 text-lime-300" />
                <span className="font-semibold text-slate-950">Pricing: {selectedStation.pricing}</span>
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 mt-6">
              <button
                onClick={() => startCharging(selectedGun, selectedStation)}
                className={`flex-1 px-6 py-3 bg-gradient-to-r from-lime-300 to-lime-200 text-slate-950 rounded-xl text-sm font-semibold shadow-md hover:from-lime-400 hover:to-lime-300 transition-colors flex items-center justify-center ${
                  selectedGun.status !== 'available' ? 'opacity-50 cursor-not-allowed' : ''
                }`}
                disabled={selectedGun.status !== 'available'}
              >
                <FaQrcode className="mr-2" /> Scan QR
              </button>
              <button
                onClick={() => setSelectedGun(null)}
                className="flex-1 px-6 py-3 bg-gray-200 text-gray-700 rounded-xl text-sm font-semibold hover:bg-gray-300 transition-colors"
              >
                Back to Station Details
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Home;