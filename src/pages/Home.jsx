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
  FaLocationArrow,
  FaCar,
  FaPlus,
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
  const [connectorTypes, setConnectorTypes] = useState(['CCS', 'TYPE1', 'TYPE2', 'CHADEMO', 'GB_T', 'NACS']);
  const [chargeModes, setChargeModes] = useState(['AC', 'DC']);
  const [isUserLoggedIn, setIsUserLoggedIn] = useState(true);
  const [walletBalance, setWalletBalance] = useState(0);
  const [userLocation, setUserLocation] = useState(null);
  
  // NEW STATES
  const [vehicles, setVehicles] = useState([]);
  const [selectedVehicle, setSelectedVehicle] = useState('');
  const [showAddVehicle, setShowAddVehicle] = useState(false);
  const [newVehiclePlate, setNewVehiclePlate] = useState('');
  const [chargingInProgress, setChargingInProgress] = useState(false);

  // Status mapping based on new API
  const statusMapping = {
    available: 'available',
    charging: 'occupied',
    offline: 'maintenance',
    maintenance: 'maintenance',
  };

  const reverseStatusMapping = Object.fromEntries(
    Object.entries(statusMapping).map(([apiStatus, internalStatus]) => [internalStatus, apiStatus])
  );

  const filterCount = Object.values(filters).filter((val) => val && val !== 0).length;
  
  useEffect(() => {
    const initializeMap = async () => {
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

        // Check authentication
        const token = localStorage.getItem('token');
        if (!token) {
          setIsUserLoggedIn(false);
          return;
        }

        // Fetch wallet balance
        try {
          const walletResponse = await api.get('/miniapp-get-wallet-balance');
          if (walletResponse.data.success) {
            setWalletBalance(walletResponse.data.balance);
          }
        } catch (error) {
          console.error('Failed to fetch wallet balance:', error);
        }

        // Fetch user's vehicles
        try {
          const vehiclesResponse = await api.get('/miniapp-vehicle-profile');
          if (vehiclesResponse.data.success) {
            setVehicles(vehiclesResponse.data.vehicles || []);
            // Set default vehicle (primary or first)
            const primaryVehicle = vehiclesResponse.data.vehicles.find(v => v.is_primary);
            if (primaryVehicle) {
              setSelectedVehicle(primaryVehicle.id);
            } else if (vehiclesResponse.data.vehicles.length > 0) {
              setSelectedVehicle(vehiclesResponse.data.vehicles[0].id);
            }
          }
        } catch (error) {
          console.error('Failed to fetch vehicles:', error);
        }

        // Fetch stations using new API endpoint
        try {
          const stationsResponse = await api.get('/miniapp-get-stations');
          console.log('Stations response:', stationsResponse.data);

          if (stationsResponse.data.success && Array.isArray(stationsResponse.data.stations)) {
            const stationsData = stationsResponse.data.stations;
            
            const stationsWithDetails = await Promise.all(
              stationsData.map(async (station) => {
                try {
                  // Fetch station details for each station
                  const detailsResponse = await api.get(`/miniapp-get-station-details?station_id=${station.id}`);
                  const stationDetails = detailsResponse.data.station;
                  
                  return {
                    id: station.id,
                    name: station.name || 'Unknown Station',
                    lat: Number(station.latitude) || 9.0,
                    lng: Number(station.longitude) || 38.74,
                    address: station.location || 'No address provided',
                    hours: stationDetails?.operating_hours || '24/7',
                    contact: stationDetails?.contact_info || 'N/A',
                    pricing: formatPricing(stationDetails?.tariffs),
                    facilities: stationDetails?.amenities || [],
                    image: `https://placehold.co/400x250/E0F2F1/047857?text=${encodeURIComponent(station.name || 'Station')}`,
                    guns: await formatGuns(station, stationDetails),
                    distance: station.distance_km || 0,
                    status: station.status || 'available',
                    max_power_kw: station.max_power_kw || 50,
                    connector_type: station.connector_type || 'CCS',
                    qr_code_data: stationDetails?.qr_code_data || `STATION_${station.id}`,
                  };
                } catch (error) {
                  console.error(`Failed to fetch details for station ${station.id}:`, error);
                  return formatBasicStation(station);
                }
              })
            );

            setStations(stationsWithDetails);
            setFilteredStations(stationsWithDetails);
            createMapMarkers(googleMap, stationsWithDetails);
          }
        } catch (error) {
          console.error('Failed to fetch stations:', error);
          setMapError('Failed to load charging stations. Please try again later.');
        }

        // Load favorites
        const savedFavorites = JSON.parse(localStorage.getItem('favorites') || '[]');
        setFavorites(savedFavorites);

        // Get user location
        if (navigator.geolocation) {
          navigator.geolocation.getCurrentPosition(
            (position) => {
              const pos = { 
                lat: position.coords.latitude, 
                lng: position.coords.longitude 
              };
              setUserLocation(pos);
              googleMap.setCenter(pos);
              
              // Create cyan marker for user location
              const userLocationMarker = new window.google.maps.Marker({
                position: pos,
                map: googleMap,
                title: 'Your Location',
                icon: {
                  path: window.google.maps.SymbolPath.CIRCLE,
                  fillColor: '#00BCD4', // Cyan color
                  fillOpacity: 1,
                  strokeColor: '#00796B',
                  strokeWeight: 2,
                  scale: 10
                },
                zIndex: 1000 // Ensure it appears above other markers
              });
              
              // Add a circle around user location
              const userLocationCircle = new window.google.maps.Circle({
                strokeColor: '#00BCD4',
                strokeOpacity: 0.3,
                strokeWeight: 1,
                fillColor: '#00BCD4',
                fillOpacity: 0.1,
                map: googleMap,
                center: pos,
                radius: 500 // 500 meters radius
              });

              // Store references for cleanup
              mapRef.current._userLocationMarker = userLocationMarker;
              mapRef.current._userLocationCircle = userLocationCircle;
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

    // Helper functions for station formatting
    const formatPricing = (tariffs) => {
      if (!tariffs || !Array.isArray(tariffs)) return 'Pricing not available';
      return tariffs.map(tariff => 
        `${tariff.name}: ${tariff.electricity_fee_per_kwh} ETB/kWh`
      ).join(', ');
    };

    const formatGuns = async (station, stationDetails) => {
      if (!station) return [];
      
      // Try to get connectors from station details first
      if (stationDetails?.connectors && Array.isArray(stationDetails.connectors)) {
        return stationDetails.connectors.map(connector => ({
          id: connector.id,
          connector_number: connector.connector_number || '1',
          type: connector.connector_type?.includes('AC') ? 'AC' : 'DC',
          power: connector.max_power_kw || station.max_power_kw || 50,
          status: statusMapping[connector.status] || 'available',
          connector: connector.connector_type || station.connector_type || 'CCS',
          is_available: connector.is_available || connector.status === 'available',
          qr_data: connector.qr_code?.qr_data || `CONNECTOR_${connector.id}`,
          voltage: connector.voltage,
          temperature_celsius: connector.temperature_celsius,
        }));
      }
      
      // Fallback to basic connector
      return [{
        id: station.id + '_1',
        connector_number: '1',
        type: station.connector_type?.includes('AC') ? 'AC' : 'DC',
        power: station.max_power_kw || 50,
        status: statusMapping[station.status] || 'available',
        connector: station.connector_type || 'CCS',
        is_available: station.status === 'available',
        qr_data: stationDetails?.qr_code_data || `STATION_${station.id}`,
      }];
    };

    const formatBasicStation = (station) => ({
      id: station.id,
      name: station.name || 'Unknown Station',
      lat: Number(station.latitude) || 9.0,
      lng: Number(station.longitude) || 38.74,
      address: station.location || 'No address provided',
      hours: '24/7',
      contact: 'N/A',
      pricing: 'Pricing not available',
      facilities: [],
      image: `https://placehold.co/400x250/E0F2F1/047857?text=${encodeURIComponent(station.name || 'Station')}`,
      guns: [{
        id: station.id + '_1',
        connector_number: '1',
        type: 'DC',
        power: station.max_power_kw || 50,
        status: statusMapping[station.status] || 'available',
        connector: station.connector_type || 'CCS',
        is_available: station.status === 'available',
        qr_data: `STATION_${station.id}`,
      }],
      distance: station.distance_km || 0,
      qr_code_data: `STATION_${station.id}`,
    });

   const createMapMarkers = (googleMap, stations) => {
  // Clear old markers
  if (mapRef.current._googleMapMarkers) {
    mapRef.current._googleMapMarkers.forEach(m => m.setMap(null));
  }

  const markers = [];

  stations.forEach((station) => {
    const hasAvailableGun = station.guns?.some(gun => gun.is_available);

    // Create animated SVG marker
    const svgMarkup = `
      <svg width="56" height="56" viewBox="0 0 56 56" xmlns="http://www.w3.org/2000/svg">
        <!-- Pulsing outer glow ring -->
        <circle cx="28" cy="28" r="22" fill="none" stroke="#8DC63F" stroke-width="4">
          <animate attributeName="r" values="20;28;20" dur="3s" repeatCount="indefinite"/>
          <animate attributeName="opacity" values="0.8;0.2;0.8" dur="3s" repeatCount="indefinite"/>
        </circle>

        <!-- Inner glowing circle -->
        <circle cx="28" cy="28" r="18" fill="#8DC63F" opacity="0.9">
          <animate attributeName="r" values="16;20;16" dur="2s" repeatCount="indefinite"/>
        </circle>

        <!-- Main station circle -->
        <circle cx="28" cy="28" r="16" fill="${hasAvailableGun ? '#8DC63F' : '#FF6B6B'}" stroke="#FFFFFF" stroke-width="3"/>

        <!-- Lightning bolt (blinks if available) -->
        <text x="28" y="36" font-size="20" text-anchor="middle" fill="white" font-weight="bold">
          ⚡
          ${hasAvailableGun ? `
            <animate attributeName="opacity" values="1;0.4;1" dur="2s" repeatCount="indefinite"/>
          ` : ''}
        </text>
      </svg>
    `;

    const marker = new window.google.maps.Marker({
      position: { lat: station.lat, lng: station.lng },
      map: googleMap,
      title: station.name,
      icon: {
        url: `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svgMarkup)}`,
        scaledSize: new window.google.maps.Size(56, 56),
        anchor: new window.google.maps.Point(28, 28),
      },
      zIndex: hasAvailableGun ? 1000 : 500, // Available stations on top
    });

    marker.addListener('click', () => {
      setSelectedStation(station);
      setSelectedGun(null);
      setActiveTab('stationInfo');
      googleMap.panTo(marker.getPosition());
      googleMap.setZoom(17);

      // Add bounce animation on click
      marker.setAnimation(window.google.maps.Animation.BOUNCE);
      setTimeout(() => marker.setAnimation(null), 2100); // 3 bounces
    });

    markers.push(marker);
  });

  mapRef.current._googleMapMarkers = markers;
};


    if (window.googleMapsLoaded) {
      initializeMap();
    } else {
      window.addEventListener('googleMapsLoaded', initializeMap);
      return () => window.removeEventListener('googleMapsLoaded', initializeMap);
    }
  }, [isUserLoggedIn]);

  // NEW FUNCTIONS
  const addNewVehicle = async () => {
    if (!newVehiclePlate.trim()) return;
    
    try {
      const response = await api.post('/miniapp-vehicle-profile', {
        plate_number: newVehiclePlate.trim(),
        make: 'Unknown',
        model: 'Unknown',
        is_primary: vehicles.length === 0
      });
      
      if (response.data.success) {
        setVehicles([...vehicles, response.data.vehicle]);
        setSelectedVehicle(response.data.vehicle.id);
        setNewVehiclePlate('');
        setShowAddVehicle(false);
      }
    } catch (error) {
      console.error('Failed to add vehicle:', error);
      alert('Failed to add vehicle. Please try again.');
    }
  };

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
        !currentFilters.connectorType || 
        (station.guns && station.guns.some((gun) => gun.connector === currentFilters.connectorType));
      
      const chargeModeMatch =
        !currentFilters.chargeMode || 
        (station.guns && station.guns.some((gun) => gun.type === currentFilters.chargeMode));
      
      const powerMatch =
        currentFilters.power === 0 || 
        (station.guns && station.guns.some((gun) => gun.power >= currentFilters.power));
      
      const availabilityMatch =
        !currentFilters.availability || 
        (station.guns && station.guns.some((gun) => gun.status === currentFilters.availability));
      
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
  
  const recenterToUser = () => {
    if (map && userLocation) {
      map.panTo(userLocation);
      map.setZoom(15);
    } else {
      console.warn('User location not available yet');
    }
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
    // Reset selected vehicle when showing new gun
    const primaryVehicle = vehicles.find(v => v.is_primary);
    if (primaryVehicle) {
      setSelectedVehicle(primaryVehicle.id);
    }
  };

  const startCharging = async (gun, station) => {
    if (!gun.is_available) {
      alert('Connector is not available. Please select an available one.');
      return;
    }

    // Check wallet balance
    if (walletBalance <= 0) {
      alert('Insufficient wallet balance. Please top up your wallet before charging.');
      return;
    }

    // Check if vehicle is selected
    if (!selectedVehicle && vehicles.length > 0) {
      alert('Please select a vehicle to start charging.');
      return;
    }

    setChargingInProgress(true);
    
    try {
      // Use connector-specific endpoint
      const response = await api.post('/miniapp-start-connector-charging', {
        qr_data: gun.qr_data || `CONNECTOR_${gun.id}`,
        vehicle_id: selectedVehicle || null
      });

      if (response.data.success) {
        // Navigate to charging session page
        window.location.hash = `/charging-detail/${response.data.session.session_id}`;
      } else {
        alert('Failed to start charging: ' + (response.data.error || 'Unknown error'));
      }
    } catch (error) {
      console.error('Failed to start charging:', error);
      if (error.response?.data?.error === 'Insufficient wallet balance. Please top up your wallet.') {
        alert('Insufficient wallet balance. Please top up your wallet before charging.');
      } else if (error.response?.data?.error?.includes('vehicle')) {
        alert('Please select a valid vehicle to start charging.');
      } else {
        alert('Failed to start charging. Please try again.');
      }
    } finally {
      setChargingInProgress(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-gradient-to-br from-slate-50 via-white to-gray-100 font-sans text-slate-950">
      {/* Top Search and Filter Bar */}
      <motion.div
        className="sticky top-0 z-20 p-4 sm:p-6 shadow-xl border-b"
        style={{
          backgroundColor: "#8DC63F",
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
              style={{ color: "#231F20" }}
            />
            <input
              type="text"
              value={search}
              onChange={handleSearch}
              placeholder="Search charging stations..."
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
                style={{ backgroundColor: "#0072BC" }}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 500 }}
              >
                {filterCount}
              </motion.span>
            )}
          </motion.button>
        </div>

        {/* Wallet Balance */}
        {isUserLoggedIn && (
          <motion.div
            className="mt-4 max-w-7xl mx-auto"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <div className="inline-flex items-center bg-white rounded-full px-4 py-2 shadow-sm">
              <span className="text-sm font-medium text-gray-600 mr-2">Wallet Balance:</span>
              <span className="text-lg font-bold text-green-600">{walletBalance.toFixed(2)} ETB</span>
            </div>
          </motion.div>
        )}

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
                    <option value="available">Available</option>
                    <option value="occupied">Occupied</option>
                    <option value="maintenance">Maintenance</option>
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
                  {/* Recenter to user location button */}
      {!showList && userLocation && (
        <motion.button
          onClick={recenterToUser}
          className="absolute z-10 bottom-24 right-16 p-3 rounded-full bg-white border border-gray-200 shadow-lg"
          aria-label="Recenter to my location"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <FaLocationArrow className="text-slate-700" />
        </motion.button>
      )}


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
                                station.guns.some((gun) => gun.is_available)
                                  ? 'text-lime-600'
                                  : 'text-orange-600'
                              }`}
                            >
                              {station.guns.some((gun) => gun.is_available)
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
                          Please <a href="/auth/signin" className="text-lime-600 hover:underline">log in</a> to view charging stations.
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
                  <p className="flex items-center">
                    <FaBolt className="mr-3 text-lime-300" />
                    <span className="font-semibold text-slate-950">
                      Max Power: {selectedStation.max_power_kw} kW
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
                            gun.is_available ? 'border-lime-200 bg-lime-50' : 'border-orange-200 bg-orange-50'
                          } flex justify-between items-center cursor-pointer hover:shadow-md transition-all duration-200`}
                          onClick={() => showGunDetails(gun, selectedStation)}
                        >
                          <div>
                            <p className="font-semibold text-lg text-slate-950">
                              Connector {gun.connector_number}{' '}
                              <span className="text-sm font-normal text-gray-600">
                                ({gun.connector}, {gun.power} kW)
                              </span>
                            </p>
                            <p
                              className={`text-sm font-medium mt-1 ${
                                gun.is_available ? 'text-lime-600' : 'text-orange-600'
                              }`}
                            >
                              Status: {gun.is_available ? 'Available' : 'Unavailable'}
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
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          >
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-slate-950">
                {selectedStation.name} - Connector {selectedGun.connector_number}
              </h2>
              <button
                onClick={() => setSelectedGun(null)}
                className="p-3 rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors"
                aria-label="Close connector details"
              >
                <FaTimes className="text-lg" />
              </button>
            </div>
            
            {/* Connector Details */}
            <div className="space-y-4 text-gray-700 text-base mb-6">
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
                    selectedGun.is_available ? 'text-lime-600' : 'text-orange-600'
                  }`}
                >
                  Status: {selectedGun.is_available ? 'Available' : 'Unavailable'}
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

            {/* Vehicle Selection */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <FaCar className="inline mr-2" />
                Select Vehicle (Optional)
              </label>
              
              {vehicles.length > 0 ? (
                <select
                  value={selectedVehicle}
                  onChange={(e) => setSelectedVehicle(e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg bg-gray-50 focus:outline-none focus:ring-2 focus:ring-lime-300"
                >
                  <option value="">No vehicle selected</option>
                  {vehicles.map((vehicle) => (
                    <option key={vehicle.id} value={vehicle.id}>
                      {vehicle.plate_number} - {vehicle.make} {vehicle.model} {vehicle.is_primary ? '(Primary)' : ''}
                    </option>
                  ))}
                </select>
              ) : (
                <div className="text-center p-4 border border-dashed border-gray-300 rounded-lg">
                  <p className="text-gray-600 mb-3">No vehicles registered yet</p>
                  {!showAddVehicle ? (
                    <button
                      onClick={() => setShowAddVehicle(true)}
                      className="px-4 py-2 bg-lime-100 text-lime-700 rounded-lg hover:bg-lime-200 transition-colors text-sm font-semibold flex items-center mx-auto"
                    >
                      <FaPlus className="mr-2" /> Add Vehicle
                    </button>
                  ) : (
                    <div className="space-y-3">
                      <input
                        type="text"
                        value={newVehiclePlate}
                        onChange={(e) => setNewVehiclePlate(e.target.value)}
                        placeholder="Enter plate number (e.g., AA-12345)"
                        className="w-full p-2 border border-gray-300 rounded-lg"
                      />
                      <div className="flex gap-2">
                        <button
                          onClick={addNewVehicle}
                          className="flex-1 px-4 py-2 bg-lime-500 text-white rounded-lg hover:bg-lime-600 transition-colors text-sm font-semibold"
                        >
                          Add
                        </button>
                        <button
                          onClick={() => setShowAddVehicle(false)}
                          className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors text-sm font-semibold"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
              
              {selectedVehicle && (
                <p className="text-sm text-gray-600 mt-2">
                  Selected: {vehicles.find(v => v.id === selectedVehicle)?.plate_number}
                </p>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-3 mt-6">
              <button
                onClick={() => startCharging(selectedGun, selectedStation)}
                disabled={!selectedGun.is_available || chargingInProgress}
                className={`flex-1 px-6 py-3 bg-gradient-to-r from-lime-300 to-lime-200 text-slate-950 rounded-xl text-sm font-semibold shadow-md hover:from-lime-400 hover:to-lime-300 transition-colors flex items-center justify-center ${
                  !selectedGun.is_available || chargingInProgress ? 'opacity-50 cursor-not-allowed' : ''
                }`}
              >
                {chargingInProgress ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-slate-950 mr-2"></div>
                    Starting...
                  </>
                ) : (
                  <>
                    <FaQrcode className="mr-2" /> Start Charging
                  </>
                )}
              </button>
              <button
                onClick={() => setSelectedGun(null)}
                className="flex-1 px-6 py-3 bg-gray-200 text-gray-700 rounded-xl text-sm font-semibold hover:bg-gray-300 transition-colors"
              >
                Back to Station Details
              </button>
            </div>
            
            {/* Help Text */}
            <p className="text-xs text-gray-500 mt-4 text-center">
              {selectedGun.is_available 
                ? "You can start charging by scanning the connector's QR code or clicking Start Charging"
                : "This connector is currently unavailable. Please select another connector."}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Home;