/*
 * Student Project: FalconCast Weather Forecast Web Dashboard
 * Developer: Dogan Aslan
 * Date: May 2026
 */
// WEATHER CODES DICTIONARY
const weatherCodes = {
    0: { text: "Clear Sky", emoji: "☀️", iconClass: "fa-solid fa-sun", theme: "theme-sunny" },
    1: { text: "Mainly Clear", emoji: "🌤️", iconClass: "fa-solid fa-cloud-sun", theme: "theme-sunny" },
    2: { text: "Partly Cloudy", emoji: "⛅", iconClass: "fa-solid fa-cloud-sun-rain", theme: "theme-cloudy" },
    3: { text: "Overcast", emoji: "☁️", iconClass: "fa-solid fa-cloud", theme: "theme-cloudy" },
    45: { text: "Foggy", emoji: "🌫️", iconClass: "fa-solid fa-smog", theme: "theme-cloudy" },
    48: { text: "Rime Fog", emoji: "🌫️", iconClass: "fa-solid fa-smog", theme: "theme-cloudy" },
    51: { text: "Light Drizzle", emoji: "🌧️", iconClass: "fa-solid fa-cloud-rain", theme: "theme-rainy" },
    53: { text: "Moderate Drizzle", emoji: "🌧️", iconClass: "fa-solid fa-cloud-rain", theme: "theme-rainy" },
    55: { text: "Heavy Drizzle", emoji: "🌧️", iconClass: "fa-solid fa-cloud-showers-heavy", theme: "theme-rainy" },
    56: { text: "Light Freezing Drizzle", emoji: "🌨️", iconClass: "fa-solid fa-snowflake", theme: "theme-snowy" },
    57: { text: "Dense Freezing Drizzle", emoji: "🌨️", iconClass: "fa-solid fa-snowflake", theme: "theme-snowy" },
    61: { text: "Slight Rain", emoji: "🌦️", iconClass: "fa-solid fa-cloud-sun-rain", theme: "theme-rainy" },
    63: { text: "Moderate Rain", emoji: "🌧️", iconClass: "fa-solid fa-cloud-rain", theme: "theme-rainy" },
    65: { text: "Heavy Rain", emoji: "🌧️", iconClass: "fa-solid fa-cloud-showers-heavy", theme: "theme-rainy" },
    66: { text: "Light Freezing Rain", emoji: "🌨️", iconClass: "fa-solid fa-snowflake", theme: "theme-snowy" },
    67: { text: "Heavy Freezing Rain", emoji: "🌨️", iconClass: "fa-solid fa-snowflake", theme: "theme-snowy" },
    71: { text: "Slight Snow Fall", emoji: "❄️", iconClass: "fa-solid fa-snowflake", theme: "theme-snowy" },
    73: { text: "Moderate Snow Fall", emoji: "❄️", iconClass: "fa-solid fa-snowflake", theme: "theme-snowy" },
    75: { text: "Heavy Snow Fall", emoji: "❄️", iconClass: "fa-solid fa-snowflake", theme: "theme-snowy" },
    77: { text: "Snow Grains", emoji: "❄️", iconClass: "fa-solid fa-snowflake", theme: "theme-snowy" },
    80: { text: "Slight Rain Showers", emoji: "🌦️", iconClass: "fa-solid fa-cloud-sun-rain", theme: "theme-rainy" },
    81: { text: "Moderate Rain Showers", emoji: "🌧️", iconClass: "fa-solid fa-cloud-rain", theme: "theme-rainy" },
    82: { text: "Violent Rain Showers", emoji: "🌧️", iconClass: "fa-solid fa-cloud-showers-heavy", theme: "theme-rainy" },
    85: { text: "Slight Snow Showers", emoji: "🌨️", iconClass: "fa-solid fa-snowflake", theme: "theme-snowy" },
    86: { text: "Heavy Snow Showers", emoji: "🌨️", iconClass: "fa-solid fa-snowflake", theme: "theme-snowy" },
    95: { text: "Thunderstorm", emoji: "⛈️", iconClass: "fa-solid fa-cloud-bolt", theme: "theme-thunder" },
    96: { text: "Storm with Slight Hail", emoji: "⛈️", iconClass: "fa-solid fa-cloud-bolt", theme: "theme-thunder" },
    99: { text: "Storm with Heavy Hail", emoji: "⛈️", iconClass: "fa-solid fa-cloud-bolt", theme: "theme-thunder" }
};

// GET CONDITIONAL SPECIFICS
function getWeatherDetail(code) {
    return weatherCodes[code] || { text: "Unknown Weather", emoji: "🌍", iconClass: "fa-solid fa-cloud", theme: "theme-cloudy" };
}

// GLOBAL STATES
let chartInstance = null;
let currentWeatherData = null;
let currentUnit = 'C'; // 'C' or 'F'
let searchDebounceTimeout = null;

// Preferences state
let userPrefs = JSON.parse(localStorage.getItem('falconcast_prefs')) || {
    viewMode: 'detailed',
    defaultCity: null,
    notifRain: false,
    notifTemp: false,
    notifUV: false,
    notifAQI: false,
    notifWind: false,
    notifMorning: false,
    profCold: false,
    profHot: false,
    profRain: false,
    profAQI: false,
    profOutdoor: false
};

window.userPrefs = userPrefs; // Expose for smart_assistant.js

// DOM ELEMENT REFERENCES
const searchInput = document.getElementById('search-input');
const suggestionsBox = document.getElementById('suggestions-box');
const historyList = document.getElementById('history-list');
const clearHistoryBtn = document.getElementById('clear-history');
const currentTimeSpan = document.getElementById('current-time');
const unitCBtn = document.getElementById('unit-c');
const unitFBtn = document.getElementById('unit-f');

const currentLoader = document.getElementById('current-loader');
const cityNameEl = document.getElementById('city-name');
const cityDetailsEl = document.getElementById('city-details');
const currentTempEl = document.getElementById('current-temp');
const weatherEmojiEl = document.getElementById('weather-emoji');
const weatherDescEl = document.getElementById('weather-desc');
const largeWeatherIcon = document.getElementById('large-weather-icon');

const valFeelsLike = document.getElementById('val-feels-like');
const valWind = document.getElementById('val-wind');
const valHumidity = document.getElementById('val-humidity');
const valPressure = document.getElementById('val-pressure');

const forecastGrid = document.getElementById('forecast-grid');
const hourlySlider = document.getElementById('hourly-slider');
const rainAlert = document.getElementById('rain-alert');
const rainAlertText = document.getElementById('rain-alert-text');
const locateBtn = document.getElementById('locate-btn');
const favoriteBtn = document.getElementById('favorite-btn');
const themeToggleBtn = document.getElementById('theme-toggle');
const langToggleBtn = document.getElementById('lang-toggle');
const settingsBtn = document.getElementById('settings-btn');
const settingsModal = document.getElementById('settings-modal');
const closeSettingsBtn = document.getElementById('close-settings-btn');
const saveSettingsBtn = document.getElementById('save-settings-btn');

const favoritesList = document.getElementById('favorites-list');

// Smart Assistant Elements
const dailySummary = document.getElementById('daily-summary');
const scoreCard = document.getElementById('score-card');
const valScore = document.getElementById('val-score');
const valScoreText = document.getElementById('val-score-text');
const outfitCard = document.getElementById('outfit-card');
const outfitList = document.getElementById('outfit-list');
const smartInsightsGrid = document.getElementById('smart-insights-grid');
const valBestTime = document.getElementById('val-best-time');
const valBestTimeReason = document.getElementById('val-best-time-reason');
const valCompareText = document.getElementById('val-compare-text');
const valWeekendText = document.getElementById('val-weekend-text');
const valWeekendDays = document.getElementById('val-weekend-days');
const smartInsightsList = document.getElementById('smart-insights-list');

// INITIALIZATION
document.addEventListener('DOMContentLoaded', () => {
    updateClock();
    setInterval(updateClock, 1000);
    
    // Apply View Mode
    if (userPrefs.viewMode === 'compact') {
        document.body.classList.add('compact-mode');
    }
    
    // Load default history & weather
    renderHistory();
    renderFavorites();
    const history = getHistory();
    if (userPrefs.defaultCity) {
        selectCity(userPrefs.defaultCity);
    } else if (history.length > 0) {
        selectCity(history[0]);
    } else {
        // Fallback default
        selectCity({
            name: "Istanbul",
            country: "Turkey",
            latitude: 41.0138,
            longitude: 28.9497,
            admin1: "Istanbul"
        });
    }

    // Input handlers
    searchInput.addEventListener('input', handleSearchInput);
    document.addEventListener('click', (e) => {
        if (!searchInput.contains(e.target) && !suggestionsBox.contains(e.target)) {
            suggestionsBox.classList.remove('active');
        }
    });

    // Toggle units
    unitCBtn.addEventListener('click', () => setUnit('C'));
    unitFBtn.addEventListener('click', () => setUnit('F'));
    
    // Clear history
    clearHistoryBtn.addEventListener('click', clearAllHistory);

    // Favorites
    favoriteBtn.addEventListener('click', toggleFavorite);

    // Theme setup
    const savedTheme = localStorage.getItem('falconcast_theme');
    if (savedTheme === 'light') {
        document.body.classList.add('light-theme');
    }
    themeToggleBtn.addEventListener('click', () => {
        document.body.classList.toggle('light-theme');
        if (document.body.classList.contains('light-theme')) {
            localStorage.setItem('falconcast_theme', 'light');
        } else {
            localStorage.setItem('falconcast_theme', 'dark');
        }
        renderChart(currentWeatherData ? currentWeatherData.forecast.daily : null);
    });

    // Language setup
    if (typeof currentLang !== 'undefined' && currentLang === 'tr') langToggleBtn.textContent = 'TR';
    langToggleBtn.addEventListener('click', () => {
        const newLang = currentLang === 'en' ? 'tr' : 'en';
        langToggleBtn.textContent = newLang.toUpperCase();
        setLanguage(newLang);
    });

    // Geolocation
    locateBtn.addEventListener('click', () => {
        if (navigator.geolocation) {
            locateBtn.style.color = 'var(--accent-blue)';
            navigator.geolocation.getCurrentPosition(async pos => {
                const lat = pos.coords.latitude;
                const lon = pos.coords.longitude;
                try {
                    const res = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`);
                    const data = await res.json();
                    selectCity({
                        name: data.city || data.locality || "My Location",
                        country: data.countryName || "Unknown",
                        latitude: lat,
                        longitude: lon,
                        admin1: data.principalSubdivision
                    });
                } catch (e) {
                    console.error("Geocoding failed", e);
                } finally {
                    locateBtn.style.color = 'var(--text-muted)';
                }
            }, () => {
                locateBtn.style.color = 'var(--text-muted)';
                alert(t('errorLoading'));
            });
        } else {
            alert("Geolocation not supported.");
        }
    });

    // Settings Modal
    settingsBtn.addEventListener('click', () => {
        // Load values
        document.getElementById('settings-lang').value = currentLang;
        document.getElementById('settings-theme').value = document.body.classList.contains('light-theme') ? 'light' : 'dark';
        document.getElementById('settings-view-mode').value = userPrefs.viewMode || 'detailed';
        
        
        ['notifRain', 'notifTemp', 'notifUV', 'notifAQI', 'notifWind', 'notifMorning'].forEach(key => {
            const input = document.getElementById('pref-' + key.replace(/([A-Z])/g, '-$1').toLowerCase());
            if (input) input.checked = userPrefs[key];
        });
        
        ['profCold', 'profHot', 'profRain', 'profAQI', 'profOutdoor'].forEach(key => {
            const input = document.getElementById('pref-' + key.replace(/([A-Z])/g, '-$1').toLowerCase());
            if (input) input.checked = userPrefs[key];
        });
        
        settingsModal.classList.remove('hidden');
    });

    const setDefaultCityBtn = document.getElementById('set-default-city-btn');
    if (setDefaultCityBtn) {
        setDefaultCityBtn.addEventListener('click', (e) => {
            e.preventDefault();
            if (navigator.geolocation) {
                setDefaultCityBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i>';
                navigator.geolocation.getCurrentPosition(async pos => {
                    const lat = pos.coords.latitude;
                    const lon = pos.coords.longitude;
                    try {
                        const res = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`);
                        const data = await res.json();
                        const city = {
                            name: data.city || data.locality || "My Location",
                            country: data.countryName || "Unknown",
                            latitude: lat,
                            longitude: lon,
                            admin1: data.principalSubdivision
                        };
                        userPrefs.defaultCity = city;
                        localStorage.setItem('falconcast_prefs', JSON.stringify(userPrefs));
                        setDefaultCityBtn.innerHTML = '<i class="fa-solid fa-check"></i> ' + city.name;
                        setTimeout(() => {
                            setDefaultCityBtn.innerHTML = '<i class="fa-solid fa-location-crosshairs"></i> ' + t('useCurrentLocation');
                        }, 3000);
                    } catch (e) {
                        console.error("Geocoding failed", e);
                        setDefaultCityBtn.innerHTML = '<i class="fa-solid fa-xmark"></i>';
                    }
                });
            }
        });
    }

    closeSettingsBtn.addEventListener('click', () => {
        settingsModal.classList.add('hidden');
    });

    saveSettingsBtn.addEventListener('click', () => {
        // Save Language
        const langVal = document.getElementById('settings-lang').value;
        if (langVal !== currentLang) {
            setLanguage(langVal);
            langToggleBtn.textContent = langVal.toUpperCase();
        }

        // Save Theme
        const themeVal = document.getElementById('settings-theme').value;
        if (themeVal === 'light') {
            document.body.classList.add('light-theme');
            localStorage.setItem('falconcast_theme', 'light');
        } else {
            document.body.classList.remove('light-theme');
            localStorage.setItem('falconcast_theme', 'dark');
        }
        
        // Save View Mode
        userPrefs.viewMode = document.getElementById('settings-view-mode').value;
        if (userPrefs.viewMode === 'compact') {
            document.body.classList.add('compact-mode');
        } else {
            document.body.classList.remove('compact-mode');
        }

        // Save Prefs
        ['notifRain', 'notifTemp', 'notifUV', 'notifAQI', 'notifWind', 'notifMorning'].forEach(key => {
            const input = document.getElementById('pref-' + key.replace(/([A-Z])/g, '-$1').toLowerCase());
            if (input) userPrefs[key] = input.checked;
        });
        
        ['profCold', 'profHot', 'profRain', 'profAQI', 'profOutdoor'].forEach(key => {
            const input = document.getElementById('pref-' + key.replace(/([A-Z])/g, '-$1').toLowerCase());
            if (input) userPrefs[key] = input.checked;
        });
        
        localStorage.setItem('falconcast_prefs', JSON.stringify(userPrefs));

        // Request notification permission if any notif is enabled
        const hasNotifs = Object.keys(userPrefs).some(k => k.startsWith('notif') && userPrefs[k]);
        if (hasNotifs && Notification.permission !== 'granted') {
            Notification.requestPermission();
        }

        settingsModal.classList.add('hidden');
        if (typeof renderDashboard === 'function' && currentWeatherData) {
            renderDashboard(); // Re-render to apply profile changes
        }
    });
});

// CLOCK
function updateClock() {
    const now = new Date();
    currentTimeSpan.textContent = now.toLocaleDateString('en-US', { 
        weekday: 'short', 
        month: 'short', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// SEARCH AUTOCOMPLETE
function handleSearchInput() {
    clearTimeout(searchDebounceTimeout);
    const query = searchInput.value.trim();
    
    if (query.length < 2) {
        suggestionsBox.classList.remove('active');
        return;
    }

    searchDebounceTimeout = setTimeout(async () => {
        try {
            const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=5&language=en&format=json`);
            const data = await res.json();
            
            if (data.results && data.results.length > 0) {
                renderSuggestions(data.results);
            } else {
                suggestionsBox.innerHTML = `<div class="suggestion-item" style="pointer-events:none; color:var(--text-muted); justify-content:center;">${t('cityNotFound')}</div>`;
                suggestionsBox.classList.add('active');
            }
        } catch (error) {
            console.error("Geocoding fetch failed: ", error);
        }
    }, 300);
}

function renderSuggestions(results) {
    suggestionsBox.innerHTML = '';
    results.forEach(city => {
        const div = document.createElement('div');
        div.className = 'suggestion-item';
        const region = city.admin1 ? `, ${city.admin1}` : '';
        div.innerHTML = `${city.name}<span class="country">${city.country}${region}</span>`;
        div.addEventListener('click', () => {
            selectCity(city);
            suggestionsBox.classList.remove('active');
            searchInput.value = '';
        });
        suggestionsBox.appendChild(div);
    });
    suggestionsBox.classList.add('active');
}

// SELECT CITY
function selectCity(city) {
    addHistory(city);
    renderHistory();
    fetchWeather(city);
}

// CONVERSION HELPERS
function cToF(c) {
    return (c * 9/5) + 32;
}
function setSkeletonState(isActive) {
    const els = [cityNameEl, cityDetailsEl, currentTempEl, weatherDescEl, valFeelsLike, valWind, valHumidity, valPressure, valScore, valScoreText, dailySummary];
    els.forEach(el => {
        if (el) {
            if (isActive) el.classList.add('skeleton');
            else el.classList.remove('skeleton');
        }
    });
}

function formatTemp(c) {
    if (currentUnit === 'F') {
        return Math.round(cToF(c));
    }
    return Math.round(c);
}

// FETCH & RENDER WEATHER
async function fetchWeather(city) {
    setSkeletonState(true);
    const offlineBanner = document.getElementById('offline-banner');
    if (offlineBanner) offlineBanner.classList.add('hidden');
    try {
        const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${city.latitude}&longitude=${city.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,surface_pressure,wind_speed_10m,wind_direction_10m,weather_code,uv_index,is_day&hourly=temperature_2m,weathercode,precipitation_probability,precipitation,windspeed_10m&daily=temperature_2m_max,temperature_2m_min,weathercode,precipitation_sum,windspeed_10m_max,sunrise,sunset,uv_index_max&minutely_15=precipitation&timezone=auto&forecast_days=10`;
        const aqiUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${city.latitude}&longitude=${city.longitude}&current=european_aqi,pm2_5`;
        
        const [res, aqiRes] = await Promise.all([fetch(weatherUrl), fetch(aqiUrl).catch(() => null)]);
        const data = await res.json();
        let aqiData = null;
        if (aqiRes && aqiRes.ok) aqiData = await aqiRes.json();
        
        currentWeatherData = {
            city: city,
            forecast: data,
            aqi: aqiData
        };
        
        // Cache for offline use
        localStorage.setItem('falconcast_last_weather', JSON.stringify(currentWeatherData));

        renderDashboard();
    } catch (error) {
        console.error("Weather fetch failed: ", error);
        // Fallback to cache
        const cachedData = localStorage.getItem('falconcast_last_weather');
        if (cachedData) {
            currentWeatherData = JSON.parse(cachedData);
            if (offlineBanner) offlineBanner.classList.remove('hidden');
            renderDashboard();
            return;
        }
        
        cityNameEl.classList.remove('skeleton');
        cityNameEl.innerHTML = `${t('errorLoading')} <button id="retry-btn" class="theme-btn" style="margin-left:10px; font-size:12px;"><i class="fa-solid fa-rotate-right"></i> ${t('retry')}</button>`;
        const retryBtn = document.getElementById('retry-btn');
        if (retryBtn) retryBtn.addEventListener('click', () => fetchWeather(city));
    } finally {
        setSkeletonState(false);
    }
}

function renderDashboard() {
    if (!currentWeatherData) return;
    
    const { city, forecast } = currentWeatherData;
    const current = forecast.current;
    const daily = forecast.daily;
    
    const condition = getWeatherDetail(current.weather_code);
    
    // Set Theme
    document.body.className = '';
    document.body.classList.add(condition.theme);

    // Update main card
    cityNameEl.textContent = city.name;
    const region = city.admin1 ? `${city.admin1}, ` : '';
    cityDetailsEl.textContent = `${region}${city.country} (${city.latitude.toFixed(4)}, ${city.longitude.toFixed(4)})`;
    
    currentTempEl.textContent = formatTemp(current.temperature_2m);
    weatherEmojiEl.textContent = condition.emoji;
    weatherDescEl.textContent = t(`weatherCodes.${current.weather_code}`);
    largeWeatherIcon.innerHTML = `<i class="${condition.iconClass}"></i>`;
    
    // Set parameters
    valFeelsLike.textContent = current.apparent_temperature !== undefined ? `${formatTemp(current.apparent_temperature)}°` : '--°';
    valWind.textContent = `${Math.round(current.wind_speed_10m)} km/h`;
    
    const humidity = current.relative_humidity_2m !== undefined ? current.relative_humidity_2m : 65;
    const pressure = current.surface_pressure !== undefined ? current.surface_pressure : 1013;
    
    valHumidity.textContent = `${Math.round(humidity)}%`;
    valPressure.textContent = `${Math.round(pressure)} hPa`;

    // UV, Sunrise, Sunset
    document.getElementById('val-uv').textContent = current.uv_index !== undefined ? current.uv_index : '--';
    if (daily.sunrise && daily.sunrise.length > 0) {
        document.getElementById('val-sunrise').textContent = daily.sunrise[0].substring(11, 16);
    }
    if (daily.sunset && daily.sunset.length > 0) {
        document.getElementById('val-sunset').textContent = daily.sunset[0].substring(11, 16);
    }

    // AQI
    if (currentWeatherData.aqi && currentWeatherData.aqi.current) {
        const aqi = currentWeatherData.aqi.current.european_aqi;
        document.getElementById('val-aqi').textContent = aqi;
        document.getElementById('val-pm25').textContent = currentWeatherData.aqi.current.pm2_5;
        let aqiLabel = 'good';
        if (aqi > 20) aqiLabel = 'moderate';
        if (aqi > 40) aqiLabel = 'unhealthySG';
        if (aqi > 60) aqiLabel = 'unhealthy';
        if (aqi > 80) aqiLabel = 'veryUnhealthy';
        if (aqi > 100) aqiLabel = 'hazardous';
        document.getElementById('val-aqi-label').textContent = t(aqiLabel);
    }

    // Favorites State
    favoriteBtn.classList.remove('hidden');
    if (isFavorite(city)) {
        favoriteBtn.classList.add('active');
        favoriteBtn.innerHTML = '<i class="fa-solid fa-heart"></i>';
        
        // Update favorite cache with latest weather
        let favs = getFavorites();
        const favIndex = favs.findIndex(item => item.name === city.name && item.country === city.country);
        if (favIndex !== -1) {
            favs[favIndex].lastTemp = Math.round(current.temperature_2m);
            favs[favIndex].lastEmoji = condition.emoji;
            localStorage.setItem('falconcast_favorites', JSON.stringify(favs));
            renderFavorites();
        }
    } else {
        favoriteBtn.classList.remove('active');
        favoriteBtn.innerHTML = '<i class="fa-regular fa-heart"></i>';
    }

    // Render components
    renderHourlyList(forecast.hourly, current.time);
    renderRainAlert(forecast.minutely_15, current.time);
    renderForecastList(daily);
    renderSmartAssistant(current, daily, forecast.hourly);

    // Render Line Chart
    renderChart(daily);
}

function renderForecastList(daily) {
    forecastGrid.innerHTML = '';
    
    for (let i = 0; i < Math.min(10, daily.time.length); i++) {
        const dateStr = daily.time[i];
        const dateObj = new Date(dateStr + 'T00:00:00');
        const dayName = dateObj.toLocaleDateString('en-US', { weekday: 'short' });
        const dayFormatted = dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        
        const code = daily.weathercode[i];
        const condition = getWeatherDetail(code);
        
        const item = document.createElement('div');
        item.className = 'forecast-list-item';
        item.innerHTML = `
            <div class="forecast-day-group">
                <span class="forecast-day">${dayName}</span>
                <span class="forecast-date">${dayFormatted}</span>
            </div>
            <div class="forecast-condition-group">
                <span class="forecast-emoji">${condition.emoji}</span>
                <span class="forecast-desc" title="${t('weatherCodes.' + code)}">${t('weatherCodes.' + code)}</span>
            </div>
            <div class="forecast-temp">
                <span class="forecast-temp-max">${formatTemp(daily.temperature_2m_max[i])}°</span>
                <span class="forecast-temp-min">${formatTemp(daily.temperature_2m_min[i])}°</span>
            </div>
        `;
        forecastGrid.appendChild(item);
    }
}

function renderHourlyList(hourly, currentTime) {
    hourlySlider.innerHTML = '';
    if (!hourly || !hourly.time) return;
    
    let startIndex = hourly.time.findIndex(t => t >= currentTime);
    if (startIndex === -1) startIndex = 0;
    
    for (let i = startIndex; i < startIndex + 24 && i < hourly.time.length; i++) {
        const timeStr = hourly.time[i];
        const hourLabel = timeStr.substring(11, 16); 
        const code = hourly.weathercode[i];
        const condition = getWeatherDetail(code);
        const rainProb = hourly.precipitation_probability ? hourly.precipitation_probability[i] : 0;
        const rainHtml = rainProb > 0 ? `<span class="hourly-rain"><i class="fa-solid fa-droplet"></i> ${rainProb}%</span>` : '';
        
        const item = document.createElement('div');
        item.className = 'hourly-item';
        item.innerHTML = `
            <span class="hourly-time">${i === startIndex ? t('now') : hourLabel}</span>
            <span class="forecast-emoji" style="font-size:24px;">${condition.emoji}</span>
            <span class="hourly-temp">${formatTemp(hourly.temperature_2m[i])}°</span>
            ${rainHtml}
        `;
        hourlySlider.appendChild(item);
    }
}

function renderRainAlert(minutely, currentTime) {
    rainAlert.classList.add('hidden');
    if (!minutely || !minutely.time) return;
    
    let startIndex = minutely.time.findIndex(t => t >= currentTime);
    if (startIndex === -1) return;
    
    const nextHour = minutely.precipitation.slice(startIndex, startIndex + 5);
    if (nextHour.length === 0) return;
    
    const currentlyRaining = nextHour[0] > 0;
    let text = "";
    
    if (currentlyRaining) {
        const stopIndex = nextHour.findIndex(p => p === 0);
        if (stopIndex !== -1) {
            text = t('rainStopping').replace('{mins}', stopIndex * 15);
        }
    } else {
        const startIdx = nextHour.findIndex(p => p > 0);
        if (startIdx !== -1) {
            text = t('rainStarting').replace('{mins}', startIdx * 15);
        }
    }
    
    if (text) {
        rainAlertText.textContent = text;
        rainAlert.classList.remove('hidden');
        
        // Notification Logic
        if (Notification.permission === 'granted') {
            const lastNotif = localStorage.getItem('falconcast_last_rain_notif');
            const nowTime = new Date().getTime();
            if (!lastNotif || nowTime - parseInt(lastNotif) > 3600000) { // 1 hour debounce
                new Notification("FalconCast Rain Alert", { body: text });
                localStorage.setItem('falconcast_last_rain_notif', nowTime.toString());
            }
        }
    }
}

function renderSmartAssistant(current, daily, hourly) {
    // 1. Weather Score
    const scoreObj = calculateWeatherScore(current, daily);
    valScore.textContent = scoreObj.score;
    valScoreText.textContent = scoreObj.text;
    scoreCard.style.display = 'flex';

    // 2. Daily Summary
    dailySummary.textContent = generateDailySummary(current, daily);
    dailySummary.style.display = 'block';

    // 3. Outfit Checklist
    const outfit = generateOutfitChecklist(current);
    outfitList.innerHTML = '';
    outfit.forEach(item => {
        const div = document.createElement('div');
        div.className = 'outfit-item';
        div.innerHTML = `<i class="fa-solid ${item.checked ? 'fa-check' : 'fa-xmark'}"></i> <span>${item.item}</span>`;
        outfitList.appendChild(div);
    });
    outfitCard.style.display = 'flex';

    // 4. Smart Insights
    smartInsightsGrid.style.display = 'grid';
    
    // Morning Briefing
    const morningBriefingStr = generateMorningBriefing(current, daily, currentWeatherData.city);
    if (morningBriefingStr) {
        document.getElementById('val-morning-briefing').textContent = morningBriefingStr;
        document.getElementById('morning-briefing-card').style.display = 'flex';
    }

    // Rain Prediction
    const rainPredictionStr = analyzeRainWindow(hourly, current.time);
    if (rainPredictionStr) {
        document.getElementById('val-rain-prediction').textContent = rainPredictionStr;
        document.getElementById('rain-prediction-card').style.display = 'flex';
    }

    // Activity Suggestions
    const activities = generateActivitySuggestions(current, hourly);
    const activityList = document.getElementById('activity-list');
    if (activities.length > 0) {
        activityList.innerHTML = '';
        activities.forEach(act => {
            const div = document.createElement('div');
            div.className = 'outfit-item';
            let iconColor = act.status === 'good' ? '#4ade80' : (act.status === 'bad' ? '#f87171' : '#fbbf24');
            let iconClass = act.status === 'good' ? 'fa-check' : (act.status === 'bad' ? 'fa-xmark' : 'fa-exclamation');
            div.innerHTML = `<i class="fa-solid ${act.icon}" style="color:var(--text-muted); margin-right:4px;"></i> <i class="fa-solid ${iconClass}" style="color:${iconColor}"></i> <span>${act.name}</span>`;
            activityList.appendChild(div);
        });
        document.getElementById('activity-suggestions-card').style.display = 'flex';
    }

    // Best Time
    const bestTime = findBestTimeToDine(hourly, current.time);
    if (bestTime) {
        valBestTime.textContent = bestTime.timeStr;
        valBestTimeReason.textContent = bestTime.reason;
    } else {
        valBestTime.textContent = '--:--';
        valBestTimeReason.textContent = t('bestTime.suboptimal');
    }

    // Compare Tomorrow
    const compare = compareTomorrow(daily);
    if (compare) {
        valCompareText.innerHTML = compare.join('<br>');
    }

    // Weekend Outlook
    const weekend = generateWeekendOutlook(daily);
    valWeekendDays.innerHTML = '';
    if (weekend) {
        valWeekendText.textContent = weekend.text;
        const satDiv = document.createElement('div');
        satDiv.className = 'weekend-day';
        satDiv.innerHTML = `<strong>Sat</strong><span class="forecast-emoji">${weekend.sat.emoji}</span><span>${weekend.sat.temp}°</span>`;
        const sunDiv = document.createElement('div');
        sunDiv.className = 'weekend-day';
        sunDiv.innerHTML = `<strong>Sun</strong><span class="forecast-emoji">${weekend.sun.emoji}</span><span>${weekend.sun.temp}°</span>`;
        valWeekendDays.appendChild(satDiv);
        valWeekendDays.appendChild(sunDiv);
    } else {
        valWeekendText.textContent = "N/A";
    }

    // Insight List
    const insights = generateInsights(hourly, daily, current);
    smartInsightsList.innerHTML = '';
    insights.forEach(ins => {
        const div = document.createElement('div');
        div.className = `insight-mini ${ins.type}`;
        div.innerHTML = `<i class="fa-solid ${ins.icon}"></i> <span>${ins.text}</span>`;
        smartInsightsList.appendChild(div);
    });
}

// CHARTING WITH CHART.JS
function renderChart(daily) {
    if (!daily) return;
    if (chartInstance) {
        chartInstance.destroy();
    }
    
    const ctx = document.getElementById('temp-trend-chart').getContext('2d');
    
    const labels = daily.time.map(t => {
        const d = new Date(t + 'T00:00:00');
        return d.toLocaleDateString('en-US', { weekday: 'short' });
    });
    
    const maxTemps = daily.temperature_2m_max.map(t => formatTemp(t));
    const minTemps = daily.temperature_2m_min.map(t => formatTemp(t));

    // Gradient styling
    const gradMax = ctx.createLinearGradient(0, 0, 0, 180);
    gradMax.addColorStop(0, 'rgba(255, 180, 50, 0.2)');
    gradMax.addColorStop(1, 'rgba(255, 180, 50, 0.0)');

    const gradMin = ctx.createLinearGradient(0, 0, 0, 180);
    gradMin.addColorStop(0, 'rgba(0, 153, 255, 0.2)');
    gradMin.addColorStop(1, 'rgba(0, 153, 255, 0.0)');

    chartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'High Temp',
                    data: maxTemps,
                    borderColor: '#ffb432',
                    borderWidth: 2,
                    backgroundColor: gradMax,
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: '#ffb432',
                    pointHoverRadius: 6
                },
                {
                    label: 'Low Temp',
                    data: minTemps,
                    borderColor: '#0099ff',
                    borderWidth: 2,
                    backgroundColor: gradMin,
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: '#0099ff',
                    pointHoverRadius: 6
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false // We don't need legend since colors are intuitive
                },
                tooltip: {
                    backgroundColor: 'rgba(10, 15, 29, 0.9)',
                    titleFont: { family: 'Outfit', size: 12 },
                    bodyFont: { family: 'Inter', size: 12 },
                    borderColor: 'rgba(255,255,255,0.08)',
                    borderWidth: 1,
                    displayColors: true,
                    callbacks: {
                        label: function(context) {
                            return ` ${context.dataset.label}: ${context.raw}°${currentUnit}`;
                        }
                    }
                }
            },
            scales: {
                x: {
                    grid: {
                        display: false
                    },
                    ticks: {
                        color: document.body.classList.contains('light-theme') ? '#64748b' : '#8e9bb0',
                        font: { family: 'Outfit', size: 11 }
                    }
                },
                y: {
                    grid: {
                        color: document.body.classList.contains('light-theme') ? 'rgba(0, 0, 0, 0.05)' : 'rgba(255, 255, 255, 0.03)'
                    },
                    ticks: {
                        color: document.body.classList.contains('light-theme') ? '#64748b' : '#8e9bb0',
                        font: { family: 'Inter', size: 11 },
                        callback: function(value) {
                            return value + '°';
                        }
                    }
                }
            }
        }
    });
}

// TOGGLE METRICS
function setUnit(unit) {
    if (currentUnit === unit) return;
    currentUnit = unit;
    
    if (unit === 'C') {
        unitCBtn.classList.add('active');
        unitFBtn.classList.remove('active');
    } else {
        unitFBtn.classList.add('active');
        unitCBtn.classList.remove('active');
    }
    
    // Rerender values
    renderDashboard();
}

// FAVORITES LOGIC
function getFavorites() {
    const favs = localStorage.getItem('falconcast_favorites');
    return favs ? JSON.parse(favs) : [];
}

function isFavorite(city) {
    if (!city) return false;
    const favs = getFavorites();
    return favs.some(item => item.name === city.name && item.country === city.country);
}

function toggleFavorite() {
    if (!currentWeatherData || !currentWeatherData.city) return;
    const city = currentWeatherData.city;
    let favs = getFavorites();
    
    if (isFavorite(city)) {
        favs = favs.filter(item => item.name !== city.name || item.country !== city.country);
        favoriteBtn.classList.remove('active');
        favoriteBtn.innerHTML = '<i class="fa-regular fa-heart"></i>';
    } else {
        // Save current weather info
        const current = currentWeatherData.forecast.current;
        const condition = getWeatherDetail(current.weather_code);
        city.lastTemp = Math.round(current.temperature_2m); // Store base C/F depending on API return? API returns C usually if not specified. Wait API is always C.
        city.lastEmoji = condition.emoji;
        
        favs.unshift(city);
        favoriteBtn.classList.add('active');
        favoriteBtn.innerHTML = '<i class="fa-solid fa-heart"></i>';
    }
    
    localStorage.setItem('falconcast_favorites', JSON.stringify(favs));
    renderFavorites();
}

function renderFavorites() {
    favoritesList.innerHTML = '';
    const favs = getFavorites();
    
    if (favs.length === 0) {
        favoritesList.innerHTML = `<li class="history-item" style="cursor: default; background:transparent; border:none; color:#5e6b7f;">${t('noFavorites')}</li>`;
        return;
    }
    
    favs.forEach((city, index) => {
        const li = document.createElement('li');
        li.className = 'history-item';
        li.innerHTML = `
            <div style="display:flex; justify-content:space-between; width:100%; align-items:center;">
                <span style="white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 120px;"><i class="fa-solid fa-heart" style="color:#ff5252; margin-right:6px; opacity:1;"></i> ${city.name}</span>
                <span style="font-size:12px; color:var(--text-secondary); margin-right: 16px;">${city.lastTemp !== undefined ? formatTemp(city.lastTemp) + '° ' + city.lastEmoji : ''}</span>
            </div>
            <i class="fa-solid fa-circle-xmark delete-history" title="Remove" style="position: absolute; right: 10px;"></i>
        `;
        
        li.addEventListener('click', () => selectCity(city));
        li.querySelector('.delete-history').addEventListener('click', (e) => {
            e.stopPropagation();
            let currentFavs = getFavorites();
            currentFavs.splice(index, 1);
            localStorage.setItem('falconcast_favorites', JSON.stringify(currentFavs));
            renderFavorites();
            
            if (currentWeatherData && currentWeatherData.city.name === city.name && currentWeatherData.city.country === city.country) {
                favoriteBtn.classList.remove('active');
                favoriteBtn.innerHTML = '<i class="fa-regular fa-heart"></i>';
            }
        });
        
        favoritesList.appendChild(li);
    });
}

// LOCALSTORAGE HISTORY ACTIONS
function getHistory() {
    const history = localStorage.getItem('weather_history');
    return history ? JSON.parse(history) : [];
}

function addHistory(city) {
    let history = getHistory();
    // Prevent duplicate entries
    history = history.filter(item => item.name.toLowerCase() !== city.name.toLowerCase() || item.country.toLowerCase() !== city.country.toLowerCase());
    // Insert at front
    history.unshift(city);
    // Limit to 10
    if (history.length > 10) history.pop();
    localStorage.setItem('weather_history', JSON.stringify(history));
}

function removeHistoryItem(index, event) {
    event.stopPropagation(); // Avoid triggering search
    let history = getHistory();
    history.splice(index, 1);
    localStorage.setItem('weather_history', JSON.stringify(history));
    renderHistory();
}

function clearAllHistory() {
    localStorage.removeItem('weather_history');
    renderHistory();
}

function renderHistory() {
    historyList.innerHTML = '';
    const history = getHistory();
    
    if (history.length === 0) {
        historyList.innerHTML = `<li class="history-item" style="cursor: default; background:transparent; border:none; color:#5e6b7f;">${t('noHistory')}</li>`;
        clearHistoryBtn.style.display = 'none';
        return;
    }
    
    clearHistoryBtn.style.display = 'flex';
    
    history.forEach((city, index) => {
        const li = document.createElement('li');
        li.className = 'history-item';
        li.innerHTML = `
            <span>${city.name}, ${city.country}</span>
            <i class="fa-solid fa-circle-xmark delete-history" title="Delete"></i>
        `;
        
        li.addEventListener('click', () => selectCity(city));
        li.querySelector('.delete-history').addEventListener('click', (e) => removeHistoryItem(index, e));
        
        historyList.appendChild(li);
    });
}
