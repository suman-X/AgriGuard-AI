"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getWeather = void 0;
const axios_1 = __importDefault(require("axios"));
const env_1 = require("../config/env");
const getWeather = (location) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        // Assuming location is a city name for simplicity, or lat/lon
        // For MVP, let's try to query by city name
        const url = `https://api.openweathermap.org/data/2.5/weather?q=${location}&appid=${env_1.env.OPENWEATHER_API_KEY}&units=metric`;
        const response = yield axios_1.default.get(url);
        return {
            temp: response.data.main.temp,
            humidity: response.data.main.humidity,
            description: response.data.weather[0].description,
            rainfall: response.data.rain ? response.data.rain['1h'] : 0
        };
    }
    catch (error) {
        console.error("Weather API Error:", error);
        // Return default/mock data on error to not block flow
        return { temp: 25, humidity: 60, description: 'unknown', rainfall: 0 };
    }
});
exports.getWeather = getWeather;
