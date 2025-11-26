"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import Link from "next/link";

interface WeatherData {
  temperature: number;
  temperature_2m_max: number;
  temperature_2m_min: number;
  time: string;
  relative_humidity_2m: number;
}

interface Location {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country: string;
  admin1?: string;
}

export default function LocationPage() {
  const params = useParams();
  const [location, setLocation] = useState<Location | null>(null);
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [isLoadingWeather, setIsLoadingWeather] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      if (!params?.id) return;

      const locationId = Array.isArray(params.id) ? params.id[0] : params.id;
      const locationData = localStorage.getItem(`location-${locationId}`);
      
      if (!locationData) {
        setError("Location not found");
        setIsLoadingWeather(false);
        return;
      }

      try {
        const parsedLocation = JSON.parse(locationData);
        setLocation(parsedLocation);
        
        // Fetch weather data using Open-Meteo Weather Forecast API
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${parsedLocation.latitude}&longitude=${parsedLocation.longitude}&current=temperature_2m,relative_humidity_2m&daily=temperature_2m_max,temperature_2m_min&timezone=auto`;
        const response = await fetch(url);
        
        if (!response.ok) {
          throw new Error(`Failed to fetch weather data: ${response.status}`);
        }

        const data = await response.json();
        
        if (!data.current || !data.daily) {
          throw new Error("No weather data available for this location");
        }

        setWeatherData({
          temperature: data.current.temperature_2m,
          temperature_2m_max: data.daily.temperature_2m_max[0],
          temperature_2m_min: data.daily.temperature_2m_min[0],
          time: data.current.time,
          relative_humidity_2m: data.current.relative_humidity_2m
        });
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load data");
        console.error("Error:", err);
      } finally {
        setIsLoadingWeather(false);
      }
    };

    fetchData();
  }, [params?.id]);

  if (!location && !isLoadingWeather) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-blue-50 to-blue-100 dark:from-gray-900 dark:to-gray-800 p-8">
        <div className="max-w-2xl mx-auto">
          <p className="text-gray-600 dark:text-gray-400">
            {error || "Location not found"}
          </p>
          <Link href="/">
            <Button className="mt-4">Back to Search</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-blue-100 dark:from-gray-900 dark:to-gray-800 p-8">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
          <Link href="/">
            <Button className="mb-6">← Back to Search</Button>
          </Link>

          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-4">
            {location?.name}
          </h1>
          
          <div className="mb-6">
            <p className="text-gray-600 dark:text-gray-400">
              {location?.admin1 ? `${location.admin1}, India` : "India"}
            </p>
            <p className="text-gray-500 dark:text-gray-500">
              Coordinates: {location?.latitude.toFixed(4)}°, {location?.longitude.toFixed(4)}°
            </p>
          </div>

          <div className="bg-blue-50 dark:bg-gray-700 p-4 rounded-lg">
            <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-3">
              Weather Information
            </h2>
            {isLoadingWeather ? (
              <div className="text-gray-600 dark:text-gray-400">
                Loading weather data...
              </div>
            ) : error ? (
              <div className="text-red-500 dark:text-red-400">
                {error}
              </div>
            ) : weatherData ? (
              <div className="space-y-2">
                <p className="text-2xl font-bold text-gray-700 dark:text-gray-300">
                  {weatherData.temperature.toFixed(1)}°C
                </p>
                <div className="flex gap-4 text-sm">
                  <p className="text-gray-700 dark:text-gray-300">
                    High: {weatherData.temperature_2m_max.toFixed(1)}°C
                  </p>
                  <p className="text-gray-700 dark:text-gray-300">
                    Low: {weatherData.temperature_2m_min.toFixed(1)}°C
                  </p>
                </div>
                <p className="text-gray-700 dark:text-gray-300">
                  Humidity: {weatherData.relative_humidity_2m}%
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Last updated: {new Date(weatherData.time).toLocaleString()}
                </p>
              </div>
            ) : (
              <div className="text-gray-600 dark:text-gray-400">
                No weather data available for this location
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}