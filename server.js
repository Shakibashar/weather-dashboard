// in server.js

// --- 1. IMPORT DEPENDENCIES ---
require('dotenv').config();
const express = require('express');

// in server.js

// --- 2. CREATE EXPRESS APP INSTANCE ---
const app = express();

// --- NEW: SERVE STATIC FILES ---
// This middleware tells Express to serve any static files it finds in the 'public' directory.
// When you visit http://localhost:3000/, Express will automatically serve public/index.html.
app.use(express.static('public'));

// --- 3. DEFINE THE PORT ---
// ... rest of your server.js file



// --- 3. DEFINE THE PORT ---
const PORT = process.env.PORT || 3000;




// in server.js ... after your imports and app creation

// ... your app.use(express.static('public')); line ...

// --- NEW: API ROUTE FOR COORDINATES ---
app.get('/api/weather/coords', async (req, res) => {
  try {
    // Read latitude and longitude from the query string (e.g., /api/weather/coords?lat=...&lon=...)
    const { lat, lon } = req.query;
    const { API_KEY } = process.env;

    if (!lat || !lon) {
      return res.status(400).json({ error: 'Latitude and longitude are required.' });
    }
    if (!API_KEY) {
      throw new Error('Server configuration error: API key is missing.');
    }
    
    // The rest of the logic is identical to the city route, just with different URL params
    const currentWeatherUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;
    const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;

    const [currentWeatherResponse, forecastResponse] = await Promise.all([
      fetch(currentWeatherUrl),
      fetch(forecastUrl),
    ]);

    if (!currentWeatherResponse.ok || !forecastResponse.ok) {
      throw new Error('Could not fetch weather for the provided coordinates.');
    }

    const currentWeather = await currentWeatherResponse.json();
    const forecast = await forecastResponse.json();

    res.json({ currentWeather, forecast });
  } catch (error) {
    console.error('Error fetching weather data by coords:', error.message);
    res.status(500).json({ error: 'Failed to fetch weather data. ' + error.message });
  }
});


// ... app.listen() call at the end

















// --- API ROUTE ---
app.get('/api/weather/:city', async (req, res) => {
  try {
    const { city } = req.params;
    const { API_KEY } = process.env;

    if (!API_KEY) {
      throw new Error('Server configuration error: API key is missing.');
    }

    const currentWeatherUrl = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`;
    const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${API_KEY}&units=metric`;

    const [currentWeatherResponse, forecastResponse] = await Promise.all([
      fetch(currentWeatherUrl),
      fetch(forecastUrl),
    ]);

    if (!currentWeatherResponse.ok || !forecastResponse.ok) {
      throw new Error('City not found or API error.');
    }

    const currentWeather = await currentWeatherResponse.json();
    const forecast = await forecastResponse.json();

    // --- THE SUCCESS RESPONSE ---
    // This is the successful fulfillment of the request.
    // We send a 200 (OK) status code by default, along with the
    // neatly packaged weather data in a JSON object.
    res.json({ currentWeather, forecast });

  } catch (error) {
    console.error('Error fetching weather data:', error.message);

    // --- THE ERROR RESPONSE ---
    // If anything in the `try` block fails, we send a different response.
    // `res.status(500)` sets the HTTP status code to 500 (Internal Server Error).
    // We then chain `.json()` to send a structured error message. This is
    // much better than sending plain text, as our frontend can parse it.
    res.status(500).json({ error: 'Failed to fetch weather data. ' + error.message });
  }
});












// --- 4. START THE SERVER ---
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});