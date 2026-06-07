const API_KEY = 'a132f50877d4de4bb014ff34cf054b18';

// Load temperatures for recommended cities
async function loadRecommendedTemps() {
    const cities = ['Tokyo', 'Paris', 'New York', 'Sydney', 'Mumbai', 'London'];
    for (let city of cities) {
        try {
            const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}`;
            const response = await fetch(url);
            const data = await response.json();
            const temp = (data.main.temp - 273.15).toFixed(0);
            const id = `temp${city.replace(/\s/g, '')}`;
            const element = document.getElementById(id);
            if (element) element.textContent = `${temp}°C`;
        } catch (error) {
            console.log(`Could not load temp for ${city}`);
        }
    }
}

function searchRecommended(city) {
    document.getElementById('cityInput').value = city;
    getWeatherByCity();
}

function showError(message) {
    const toast = document.getElementById('errorToast');
    document.getElementById('errorMessage').textContent = message;
    toast.classList.add('show');
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

function formatDateTime() {
    const now = new Date();
    return now.toLocaleDateString('en-US', { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function createWeatherAnimation(condition) {
    const container = document.getElementById('weatherAnimation');
    container.innerHTML = '';
    
    if (condition.includes('Clear')) {
        const sun = document.createElement('div');
        sun.className = 'sun';
        container.appendChild(sun);
    } 
    else if (condition.includes('Clouds')) {
        const cloud = document.createElement('div');
        cloud.className = 'cloud';
        cloud.textContent = '☁️';
        container.appendChild(cloud);
    }
    else if (condition.includes('Rain')) {
        const rainContainer = document.createElement('div');
        rainContainer.className = 'rain-container';
        for (let i = 0; i < 30; i++) {
            const drop = document.createElement('div');
            drop.className = 'rain-drop-anim';
            drop.style.left = Math.random() * 100 + '%';
            drop.style.animationDelay = Math.random() * 2 + 's';
            drop.style.animationDuration = 0.5 + Math.random() + 's';
            rainContainer.appendChild(drop);
        }
        container.appendChild(rainContainer);
    }
    else if (condition.includes('Snow')) {
        const snowContainer = document.createElement('div');
        snowContainer.className = 'snow-container';
        for (let i = 0; i < 20; i++) {
            const snow = document.createElement('div');
            snow.className = 'snow-flake-anim';
            snow.textContent = '❄️';
            snow.style.left = Math.random() * 100 + '%';
            snow.style.animationDelay = Math.random() * 3 + 's';
            snow.style.animationDuration = 2 + Math.random() * 2 + 's';
            snowContainer.appendChild(snow);
        }
        container.appendChild(snowContainer);
    }
    else if (condition.includes('Thunderstorm')) {
        const thunder = document.createElement('div');
        thunder.className = 'thunder';
        thunder.textContent = '⛈️';
        container.appendChild(thunder);
    }
    else {
        const defaultIcon = document.createElement('div');
        defaultIcon.style.fontSize = '100px';
        defaultIcon.textContent = '🌍';
        container.appendChild(defaultIcon);
    }
}

function createParticles() {
    const bg = document.getElementById('animatedBg');
    for (let i = 0; i < 50; i++) {
        const particle = document.createElement('div');
        particle.className = 'particle';
        const size = Math.random() * 5 + 2;
        particle.style.width = size + 'px';
        particle.style.height = size + 'px';
        particle.style.left = Math.random() * 100 + '%';
        particle.style.animationDuration = 5 + Math.random() * 10 + 's';
        particle.style.animationDelay = Math.random() * 10 + 's';
        bg.appendChild(particle);
    }
}

function updateUI(data) {
    const temp = (data.main.temp - 273.15).toFixed(1);
    const feelsLike = (data.main.feels_like - 273.15).toFixed(1);
    const condition = data.weather[0].main;
    
    document.getElementById('cityName').textContent = `${data.name}, ${data.sys.country}`;
    document.getElementById('dateTime').textContent = formatDateTime();
    document.getElementById('temperature').textContent = temp;
    document.getElementById('feelsLike').textContent = `Feels like ${feelsLike}°C`;
    document.getElementById('condition').textContent = data.weather[0].description;
    document.getElementById('humidity').textContent = `${data.main.humidity}%`;
    document.getElementById('wind').textContent = `${(data.wind.speed * 3.6).toFixed(1)} km/h`;
    document.getElementById('clouds').textContent = `${data.clouds.all}%`;
    document.getElementById('pressure').textContent = `${data.main.pressure} hPa`;
    document.getElementById('visibility').textContent = `${(data.visibility / 1000).toFixed(1)} km`;
    document.getElementById('uvIndex').textContent = '5 (Moderate)';
    
    // Set background based on weather
    document.body.setAttribute('data-weather', condition);
    
    // Create weather animation
    createWeatherAnimation(condition);
    
    // Show weather content
    document.getElementById('loadingScreen').style.display = 'none';
    document.getElementById('weatherContent').style.display = 'block';
}

async function getWeatherByCity() {
    const city = document.getElementById('cityInput').value.trim();
    if (!city) {
        showError('Please enter a city name');
        return;
    }
    
    // Show loading
    document.getElementById('loadingScreen').style.display = 'block';
    document.getElementById('weatherContent').style.display = 'none';
    
    const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}`;
    
    try {
        const response = await fetch(url);
        if (!response.ok) throw new Error('City not found');
        const data = await response.json();
        updateUI(data);
    } catch (error) {
        showError(error.message);
        document.getElementById('loadingScreen').style.display = 'block';
        document.getElementById('weatherContent').style.display = 'none';
    }
}

function getWeatherByLocation() {
    if (!navigator.geolocation) {
        showError('Geolocation not supported');
        return;
    }
    
    document.getElementById('loadingScreen').style.display = 'block';
    document.getElementById('weatherContent').style.display = 'none';
    
    navigator.geolocation.getCurrentPosition(async (position) => {
        const { latitude, longitude } = position.coords;
        const url = `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${API_KEY}`;
        
        try {
            const response = await fetch(url);
            const data = await response.json();
            updateUI(data);
            document.getElementById('cityInput').value = data.name;
        } catch (error) {
            showError('Could not get weather for your location');
        }
    }, () => {
        showError('Please allow location access');
        document.getElementById('loadingScreen').style.display = 'block';
    });
}

// Initialize
createParticles();
loadRecommendedTemps();
getWeatherByCity();

// Enter key support
document.getElementById('cityInput').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') getWeatherByCity();
});