// smart_assistant.js

/**
 * Calculates a comfort score from 0 to 100 based on current conditions.
 */
function calculateWeatherScore(current, daily) {
    if (!current || !daily) return { score: 0, text: t('errorLoading') };

    let score = 100;
    const temp = current.temperature_2m;
    const wind = current.wind_speed_10m;
    const humidity = current.relative_humidity_2m;
    const uv = current.uv_index;
    const code = current.weather_code;

    // Temperature deduction (ideal is 18-24 C)
    if (temp < 0) score -= 40;
    else if (temp < 10) score -= 20;
    else if (temp < 15) score -= 5;
    else if (temp > 35) score -= 40;
    else if (temp > 30) score -= 20;
    else if (temp > 25) score -= 5;

    // Wind deduction (ideal is < 10 km/h)
    if (wind > 40) score -= 30;
    else if (wind > 25) score -= 15;
    else if (wind > 15) score -= 5;

    // Humidity deduction (ideal is 30-60%)
    if (humidity > 85) score -= 15;
    else if (humidity > 70) score -= 5;
    else if (humidity < 20) score -= 5;

    // Rain/Snow deduction
    const badCodes = [51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 71, 73, 75, 77, 80, 81, 82, 85, 86, 95, 96, 99];
    if (badCodes.includes(code)) {
        score -= 30;
    }

    // UV deduction
    if (uv > 8) score -= 15;
    else if (uv > 5) score -= 5;

    score = Math.max(0, Math.min(100, score));

    let textKey = 'score.great';
    if (score < 40) textKey = 'score.poor';
    else if (score < 60) textKey = 'score.fair';
    else if (score < 80) textKey = 'score.good';

    return { score, text: t(textKey) };
}

/**
 * Generates a natural language summary of the day.
 */
function generateDailySummary(current, daily) {
    if (!current || !daily || !daily.temperature_2m_max || daily.temperature_2m_max.length === 0) return "";
    
    const max = Math.round(daily.temperature_2m_max[0]);
    const min = Math.round(daily.temperature_2m_min[0]);
    const condition = t('weatherCodes.' + current.weather_code).toLowerCase();
    
    let summary = t('summary.template')
        .replace('{condition}', condition)
        .replace('{max}', formatTemp(max))
        .replace('{min}', formatTemp(min));
    
    return summary;
}

/**
 * Finds the best 3-hour window to go outside in the next 24 hours.
 */
function findBestTimeToDine(hourly, currentTime) {
    if (!hourly || !hourly.time) return null;
    
    let startIndex = hourly.time.findIndex(t => t >= currentTime);
    if (startIndex === -1) startIndex = 0;
    
    let bestWindow = null;
    let bestScore = -999;
    
    for (let i = startIndex; i < startIndex + 21 && i < hourly.time.length - 2; i++) {
        let windowScore = 0;
        let isDaylight = false;
        
        for (let j = 0; j < 3; j++) {
            const idx = i + j;
            const temp = hourly.temperature_2m[idx];
            const wind = hourly.windspeed_10m ? hourly.windspeed_10m[idx] : 0;
            const rain = hourly.precipitation_probability ? hourly.precipitation_probability[idx] : 0;
            const hour = parseInt(hourly.time[idx].substring(11, 13));
            
            // Prefer daytime (approx 7 to 19)
            if (hour >= 7 && hour <= 19) isDaylight = true;
            
            // Ideal temp 18-24
            if (temp >= 15 && temp <= 25) windowScore += 10;
            else if (temp < 5 || temp > 32) windowScore -= 10;
            
            // Penalize rain and wind
            windowScore -= (rain / 10);
            if (wind > 20) windowScore -= 5;
        }
        
        if (isDaylight) windowScore += 5;
        
        if (windowScore > bestScore) {
            bestScore = windowScore;
            bestWindow = { start: i, end: i + 2, score: windowScore };
        }
    }
    
    if (!bestWindow) return null;
    
    const startTime = hourly.time[bestWindow.start].substring(11, 16);
    const endTime = hourly.time[bestWindow.end + 1] ? hourly.time[bestWindow.end + 1].substring(11, 16) : hourly.time[bestWindow.end].substring(11, 16);
    
    let reasonKey = 'bestTime.good';
    if (bestScore < 0) reasonKey = 'bestTime.suboptimal';
    else if (bestScore > 20) reasonKey = 'bestTime.perfect';
    
    return { timeStr: `${startTime} - ${endTime}`, reason: t(reasonKey) };
}

/**
 * Compares tomorrow's forecast to today's.
 */
function compareTomorrow(daily) {
    if (!daily || daily.temperature_2m_max.length < 2) return null;
    
    const maxToday = daily.temperature_2m_max[0];
    const maxTomorrow = daily.temperature_2m_max[1];
    const diff = Math.round(maxTomorrow - maxToday);
    
    let tempStr = "";
    if (diff > 1) tempStr = t('compare.warmer').replace('{diff}', formatTemp(Math.abs(diff)));
    else if (diff < -1) tempStr = t('compare.cooler').replace('{diff}', formatTemp(Math.abs(diff)));
    else tempStr = t('compare.sameTemp');
    
    const rainToday = daily.precipitation_sum[0] || 0;
    const rainTomorrow = daily.precipitation_sum[1] || 0;
    let rainStr = "";
    if (rainTomorrow > rainToday + 1) rainStr = t('compare.moreRain');
    else if (rainTomorrow < rainToday - 1) rainStr = t('compare.lessRain');
    
    return [tempStr, rainStr].filter(Boolean);
}

/**
 * Generates 3-4 smart insights.
 */
function generateInsights(hourly, daily, current) {
    const insights = [];
    
    // Check next 12 hours rain
    if (hourly && hourly.precipitation_probability) {
        const startIndex = hourly.time.findIndex(t => t >= current.time);
        if (startIndex !== -1) {
            let maxRainProb = 0;
            for (let i = startIndex; i < startIndex + 12 && i < hourly.time.length; i++) {
                if (hourly.precipitation_probability[i] > maxRainProb) {
                    maxRainProb = hourly.precipitation_probability[i];
                }
            }
            if (maxRainProb < 10) insights.push({ icon: 'fa-sun', text: t('insight.noRain12h'), type: 'positive' });
            else if (maxRainProb > 60) insights.push({ icon: 'fa-umbrella', text: t('insight.rainExpected'), type: 'negative' });
        }
    }
    
    // UV Check
    if (current.uv_index > 6) {
        insights.push({ icon: 'fa-glasses', text: t('insight.highUV'), type: 'warning' });
    }
    
    // Wind Check
    if (current.wind_speed_10m > 25) {
        insights.push({ icon: 'fa-wind', text: t('insight.strongWind'), type: 'negative' });
    }
    
    // Evening cooler
    if (daily && daily.temperature_2m_min.length > 0 && current.temperature_2m - daily.temperature_2m_min[0] > 8) {
        insights.push({ icon: 'fa-temperature-arrow-down', text: t('insight.eveningCooler'), type: 'neutral' });
    }

    if (insights.length < 3) {
        insights.push({ icon: 'fa-person-walking', text: t('insight.goodForWalking'), type: 'positive' });
    }
    
    return insights.slice(0, 4);
}

/**
 * Analyzes weekend weather (Saturday/Sunday)
 */
function generateWeekendOutlook(daily) {
    if (!daily || !daily.time) return null;
    
    let satIndex = -1;
    let sunIndex = -1;
    
    for (let i = 0; i < daily.time.length; i++) {
        const date = new Date(daily.time[i] + 'T00:00:00');
        if (date.getDay() === 6) satIndex = i;
        if (date.getDay() === 0) sunIndex = i;
    }
    
    if (satIndex === -1 || sunIndex === -1) return null; // Weekend not in range
    
    const satRain = daily.precipitation_sum[satIndex] || 0;
    const sunRain = daily.precipitation_sum[sunIndex] || 0;
    const satCode = daily.weathercode[satIndex];
    const sunCode = daily.weathercode[sunIndex];
    
    let summary = t('weekend.good');
    if (satRain > 2 && sunRain > 2) summary = t('weekend.rainy');
    else if (satRain > sunRain) summary = t('weekend.sundayBetter');
    else if (sunRain > satRain) summary = t('weekend.saturdayBetter');
    
    return {
        sat: { emoji: getWeatherDetail(satCode).emoji, temp: formatTemp(daily.temperature_2m_max[satIndex]) },
        sun: { emoji: getWeatherDetail(sunCode).emoji, temp: formatTemp(daily.temperature_2m_max[sunIndex]) },
        text: summary
    };
}

/**
 * Returns an array of outfit items with status (✅/❌)
 */
function generateOutfitChecklist(current) {
    if (!current) return [];
    const temp = current.temperature_2m;
    const wind = current.wind_speed_10m;
    const code = current.weather_code;
    const uv = current.uv_index;
    
    const isRaining = [51, 53, 55, 61, 63, 65, 80, 81, 82, 95, 96, 99].includes(code);
    const isSnowing = [56, 57, 66, 67, 71, 73, 75, 77, 85, 86].includes(code);
    
    const checklist = [];
    
    // Tops
    if (temp < 5) checklist.push({ item: t('outfit.heavyJacket'), checked: true });
    else if (temp < 15) checklist.push({ item: t('outfit.lightJacket'), checked: true });
    else if (temp > 22) checklist.push({ item: t('outfit.tshirt'), checked: true });
    else checklist.push({ item: t('outfit.longSleeve'), checked: true });
    
    // Bottoms & Extras
    if (temp < 10) checklist.push({ item: t('outfit.gloves'), checked: true });
    
    if (uv > 5) checklist.push({ item: t('outfit.sunglasses'), checked: true });
    else if (uv <= 2 && temp < 20) checklist.push({ item: t('outfit.sunglasses'), checked: false });
    
    if (isRaining || isSnowing) checklist.push({ item: t('outfit.umbrella'), checked: true });
    else if (temp > 15) checklist.push({ item: t('outfit.umbrella'), checked: false });
    
    if (isSnowing) checklist.push({ item: t('outfit.boots'), checked: true });
    
    // Only return up to 4 distinct items for space
    return checklist.slice(0, 4);
}

/**
 * Generates a Morning Briefing
 */
function generateMorningBriefing(current, daily, city) {
    if (!current || !daily || !city) return null;
    
    const max = Math.round(daily.temperature_2m_max[0]);
    const min = Math.round(daily.temperature_2m_min[0]);
    const rainSum = daily.precipitation_sum[0] || 0;
    const condition = t('weatherCodes.' + current.weather_code).toLowerCase();
    
    let text = t('summary.template').replace('{condition}', condition).replace('{max}', max).replace('{min}', min);
    
    if (rainSum === 0) text += " " + (currentLang === 'tr' ? "Bugün yağmur beklenmiyor." : "No rain expected today.");
    else text += " " + (currentLang === 'tr' ? "Yağmur ihtimaline karşı hazırlıklı olun." : "Be prepared for rain.");
    
    if (window.userPrefs && window.userPrefs.profCold && max < 20) {
        text += " " + (currentLang === 'tr' ? "Çabuk üşüdüğünüz için kalın giyinmeniz önerilir." : "Since you get cold easily, dress warmly.");
    }
    
    return text;
}

/**
 * Predicts rain start and end times in the next 24 hours.
 */
function analyzeRainWindow(hourly, currentTime) {
    if (!hourly || !hourly.precipitation) return null;
    
    let startIndex = hourly.time.findIndex(t => t >= currentTime);
    if (startIndex === -1) startIndex = 0;
    
    let rainStart = -1;
    let rainEnd = -1;
    
    // Look ahead 24 hours
    for (let i = startIndex; i < startIndex + 24 && i < hourly.time.length; i++) {
        const isRaining = hourly.precipitation[i] > 0;
        if (isRaining && rainStart === -1) {
            rainStart = i;
        } else if (!isRaining && rainStart !== -1 && rainEnd === -1) {
            rainEnd = i;
        }
    }
    
    if (rainStart === -1) {
        return currentLang === 'tr' ? "Önümüzdeki 24 saat yağmur beklenmiyor." : "No rain expected in the next 24 hours.";
    }
    
    const startTimeStr = hourly.time[rainStart].substring(11, 16);
    if (rainStart === startIndex) {
        if (rainEnd !== -1) {
            const endTimeStr = hourly.time[rainEnd].substring(11, 16);
            return currentLang === 'tr' ? `Şu an yağmurlu. ${endTimeStr} civarında durması bekleniyor.` : `Raining now. Expected to stop around ${endTimeStr}.`;
        }
        return currentLang === 'tr' ? "Yağışlı bir gün." : "A rainy day.";
    }
    
    return currentLang === 'tr' ? `Yağmurun ${startTimeStr} civarında başlaması bekleniyor.` : `Rain is expected to start around ${startTimeStr}.`;
}

/**
 * Generates Activity Suggestions
 */
function generateActivitySuggestions(current, hourly) {
    if (!current) return [];
    
    const temp = current.temperature_2m;
    const wind = current.wind_speed_10m;
    const rain = hourly && hourly.precipitation_probability ? hourly.precipitation_probability[0] : 0;
    
    const activities = [];
    
    // Walking
    let walking = { icon: 'fa-person-walking', name: currentLang === 'tr' ? 'Yürüyüş' : 'Walking', status: 'good' };
    if (rain > 50 || wind > 30 || temp < 0 || temp > 35) walking.status = 'bad';
    activities.push(walking);
    
    // Running
    let running = { icon: 'fa-person-running', name: currentLang === 'tr' ? 'Koşu' : 'Running', status: 'good' };
    if (rain > 30 || wind > 25 || temp < 5 || temp > 30) running.status = 'bad';
    if (window.userPrefs && window.userPrefs.profOutdoor && running.status === 'bad') running.status = 'warning'; // show they should be careful
    activities.push(running);
    
    // Picnic
    let picnic = { icon: 'fa-basket-shopping', name: currentLang === 'tr' ? 'Piknik' : 'Picnic', status: 'good' };
    if (rain > 20 || wind > 20 || temp < 15 || temp > 35) picnic.status = 'bad';
    activities.push(picnic);
    
    return activities;
}
