import axios from 'axios';
import { env } from '../config/env';

export const getWeather = async (location: string) => {
    try {
        // Assuming location is a city name for simplicity, or lat/lon
        // For MVP, let's try to query by city name
        const url = `https://api.openweathermap.org/data/2.5/weather?q=${location}&appid=${env.OPENWEATHER_API_KEY}&units=metric`;

        const response = await axios.get(url);
        return {
            temp: response.data.main.temp,
            humidity: response.data.main.humidity,
            description: response.data.weather[0].description,
            rainfall: response.data.rain ? response.data.rain['1h'] : 0
        };
    } catch (error) {
        console.error("Weather API Error:", error);
        // Return default/mock data on error to not block flow
        return { temp: 25, humidity: 60, description: 'unknown', rainfall: 0 };
    }
};
