import type { APIRoute } from 'astro';

// This route must NOT be prerendered — it runs as a Cloudflare Worker at request time.
export const prerender = false;

// NYC coordinates as default location
const LAT = 40.7128;
const LON = -74.006;

// Maps Open-Meteo WMO weather codes to human-readable descriptions
function describeWeatherCode(code: number): string {
  if (code === 0) return 'Clear sky';
  if (code <= 3) return 'Partly cloudy';
  if (code <= 48) return 'Foggy';
  if (code <= 55) return 'Drizzle';
  if (code <= 65) return 'Rain';
  if (code <= 75) return 'Snow';
  if (code === 77) return 'Snow grains';
  if (code <= 82) return 'Rain showers';
  if (code <= 86) return 'Snow showers';
  if (code <= 99) return 'Thunderstorm';
  return 'Unknown';
}

export const GET: APIRoute = async () => {
  const url =
    `https://api.open-meteo.com/v1/forecast` +
    `?latitude=${LAT}&longitude=${LON}` +
    `&current_weather=true` +
    `&temperature_unit=fahrenheit` +
    `&wind_speed_unit=mph`;

  const upstream = await fetch(url);

  if (!upstream.ok) {
    return new Response(JSON.stringify({ error: 'Failed to fetch weather data' }), {
      status: 502,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const data = await upstream.json() as {
    current_weather: {
      temperature: number;
      windspeed: number;
      winddirection: number;
      weathercode: number;
      is_day: number;
    };
  };

  const { temperature, windspeed, winddirection, weathercode, is_day } = data.current_weather;

  return new Response(
    JSON.stringify({
      location: 'New York City',
      temperature_f: temperature,
      wind_mph: windspeed,
      wind_direction_deg: winddirection,
      condition: describeWeatherCode(weathercode),
      is_day: is_day === 1,
    }),
    {
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-store',
      },
    }
  );
};
