// Get references to all the HTML elements we will be interacting with.
// ... (your existing element references remain unchanged)
const searchFormEl = document.querySelector('#search-form');

const searchInputEl = document.querySelector('#search-form input');

const loaderEl = document.querySelector('#loader');

const errorContainerEl = document.querySelector('#error-container');

const historyContainerEl = document.querySelector('#history-container');
// This function is responsible for taking the weather data object and updating the UI.
// Get references to all the HTML elements we will be interacting with.
const cityNameEl = document.querySelector('#city-name-date');
const temperatureEl = document.querySelector('#temperature');
const humidityEl = document.querySelector('#humidity');
const windSpeedEl = document.querySelector('#wind-speed');
const forecastContainerEl = document.querySelector('#forecast-container');

// This function is responsible for taking the weather data object and updating the UI.
function displayCurrentWeather(data) {
  const currentDate = new Date().toLocaleDateString();
  cityNameEl.textContent = `${data.name} (${currentDate})`;
  temperatureEl.textContent = `Temperature: ${Math.round(data.main.temp)}°C`;
  humidityEl.textContent = `Humidity: ${data.main.humidity}%`;
  windSpeedEl.textContent = `Wind Speed: ${data.wind.speed}`;
}

// This function is responsible for creating and displaying the 5-day forecast cards.
function displayForecast(forecastList) {

    forecastContainerEl.innerHTML = '';

  // We loop through the forecast list, jumping 8 indexes at a time to get one forecast per day.
  for (let i = 0; i < forecastList.length; i += 8) {
    const dailyForecast = forecastList[i];

    // --- NEW CODE STARTS HERE ---

    // 1. Create a new 'div' element. This will be the container for a single forecast card.
    //    `document.createElement()` creates a new HTML element in memory, but it is NOT
    //    yet attached to the actual page (the DOM).
    const card = document.createElement('div');

    // 2. Add the 'forecast-card' class to the new div. This is a critical step!
    //    The CSS styles we wrote earlier for `.forecast-card` will now be applied
    //    to this element, giving it the correct background, border, padding, etc.
    card.classList.add('forecast-card');

    // In the next task, we will create more elements (h3, p, img) and put them INSIDE this card.
    // For now, let's log the `card` element to the console. You'll see that you are creating
    // a real HTML element in each iteration of the loop!

    const date = new Date(dailyForecast.dt_txt);
    const dateEl = document.createElement('h3');
    dateEl.textContent = date.toLocaleDateString();

    const iconCode = dailyForecast.weather[0].icon;
    const iconUrl = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
    const iconEl = document.createElement('img');
    iconEl.setAttribute('src', iconUrl);

    iconEl.setAttribute('alt',dailyForecast.weather[0].description);

    const tempEl = document.createElement('p');
    tempEl.textContent = `Temp: ${Math.round(dailyForecast.main.temp)} °C`;

    const humidityEl = document.createElement('p');
    humidityEl.textContent = `Humidity: ${dailyForecast.main.humidity} %`;


    card.append(dateEl, iconEl, tempEl, humidityEl);

    forecastContainerEl.appendChild(card);
  }

}



function renderHistory() {
  debugger; // Pause here to inspect history data

  const history = JSON.parse(localStorage.getItem('weatherHistory') || '[]');

  historyContainerEl.innerHTML ='';

  for (const city of history) {

    const historyBtn = document.createElement('button');
    historyBtn.textContent = city;

    historyBtn.classList.add('history-btn');

    historyBtn.setAttribute('data-city',city);

    historyContainerEl.append(historyBtn);
  }

}


function saveCityToHistory(city) {

  const historyString = localStorage.getItem('weatherHistory') || '[]';
  let history = JSON.parse(historyString);

  history = history.filter(existingCity => existingCity.toLowerCase() !== city.toLowerCase());

  history.unshift(city);


  if(history.lenght >10) {
    history =  history.slice(0,10);
  }

  localStorage.setItem('weatherHistory', JSON.stringify(history));
  
  renderHistory();
}

renderHistory();

// --- MAJOR REFACTOR OF fetchWeather FUNCTION ---
async function fetchWeather(city) {
  try {

    errorContainerEl.classList.add('hidden');

    
    forecastContainerEl.innerHTML ='';  


    loaderEl.classList.remove('hidden');
    

    const response = await fetch(`/api/weather/${city}`);

    // Check if any of the responses were not successful.

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error ||'An Unknown error occured.');
      }

    // Parse both JSON bodies concurrently. `Promise.all` returns an array of the parsed data.
    const { currentWeather, forecast } = await response.json();

    // Now we have both data objects and can call our display functions.
    displayCurrentWeather(currentWeather);
    // We pass the `list` property of the forecast data to our display function.
    displayForecast(forecast.list);


    saveCityToHistory(currentWeather.name);

  } catch (error) {
    console.error('Frontend Fetch Error:', error);
    errorContainerEl.textContent = error.message;
    errorContainerEl.classList.remove('hidden');
  }
  finally {
    loaderEl.classList.add('hidden');
  }
}

searchFormEl.addEventListener('submit', (event) => {
    event.preventDefault();
    const city = searchInputEl.value.trim();

    if (city) {
        fetchWeather(city);

        searchInputEl.value ='';      

    }
    else {
            console.log(`Input is empty. Please enter a city name.`);

    }
});

historyContainerEl.addEventListener('click', (event) => {

  if(event.target.matches('.history-btn')) {

    const city = event.target.dataset.city;

    fetchWeather(city);
  }
});
  


if(navigator.geolocation) {
  navigator.geolocation.getCurrentPosition(
    (position) => {
      const latitude = position.coords.latitude;
      const longitude = position.coords.longitude;

      fetchWeatherByCoords(latitude, longitude);
    },
    (error) => {
      console.error('Error getting user location: ', error);

    }
  );
} else {
  console.log('Geolocation is not supported for this Browser .');
}




// --- MAJOR REFACTOR OF fetchWeather FUNCTION ---
async function fetchWeatherByCoords(lat, lon) {
  try {

    errorContainerEl.classList.add('hidden');

    
    
    forecastContainerEl.innerHTML ='';  


    loaderEl.classList.remove('hidden');
    // We now construct two different API URLs.
   
    const response = await fetch(`/api/weather/coords?lat=${lat}&lon=${lon}`);
                                


    // Check if any of the responses were not successful.
   
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error ||'An unknown error occured.');
      }

    const {currentWeather, forecast}=await response.json();
    

    // Now we have both data objects and can call our display functions.
    displayCurrentWeather(currentWeather);
    // We pass the `list` property of the forecast data to our display function.
    displayForecast(forecast.list);


    saveCityToHistory(currentWeather.name);

  } catch (error) {
    console.error('Frontend Cooords Fetch error :', error);
    errorContainerEl.textContent = 'Could not fetch weather for your location.'+error.message;
    errorContainerEl.classList.remove('hidden');
  }
  finally {
    loaderEl.classList.add('hidden');
  }
}
