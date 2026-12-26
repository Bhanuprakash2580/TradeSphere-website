/** Ports and cities the owner can mark on the map. Add a line to add a place. [code, name, country, latitude, longitude] */
const list: [string, string, string, number, number][] = [
  ['NSA', 'Nhava Sheva', 'India', 18.95, 72.95], ['MUN', 'Mundra', 'India', 22.74, 69.7], ['MAA', 'Chennai', 'India', 13.1, 80.3],
  ['CCU', 'Kolkata', 'India', 22.55, 88.3], ['COK', 'Kochi', 'India', 9.97, 76.25], ['VTZ', 'Visakhapatnam', 'India', 17.69, 83.29],
  ['CMB', 'Colombo', 'Sri Lanka', 6.95, 79.84], ['CGP', 'Chattogram', 'Bangladesh', 22.31, 91.8],
  ['SIN', 'Singapore', 'Singapore', 1.26, 103.84], ['PKG', 'Port Klang', 'Malaysia', 3.0, 101.39], ['LCH', 'Laem Chabang', 'Thailand', 13.08, 100.88],
  ['SGN', 'Ho Chi Minh City', 'Vietnam', 10.76, 106.7], ['JKT', 'Jakarta', 'Indonesia', -6.1, 106.88], ['MNL', 'Manila', 'Philippines', 14.59, 120.96],
  ['SHA', 'Shanghai', 'China', 31.23, 121.49], ['SZX', 'Shenzhen', 'China', 22.48, 114.05], ['PUS', 'Busan', 'South Korea', 35.1, 129.04], ['TYO', 'Tokyo', 'Japan', 35.62, 139.78],
  ['DXB', 'Jebel Ali', 'United Arab Emirates', 25.01, 55.06], ['DMM', 'Dammam', 'Saudi Arabia', 26.5, 50.2], ['JED', 'Jeddah', 'Saudi Arabia', 21.48, 39.17],
  ['SOH', 'Sohar', 'Oman', 24.5, 56.63], ['HMD', 'Hamad', 'Qatar', 25.02, 51.62], ['IST', 'Istanbul', 'Türkiye', 40.97, 28.68],
  ['RTM', 'Rotterdam', 'Netherlands', 51.95, 4.14], ['ANR', 'Antwerp', 'Belgium', 51.27, 4.34], ['HAM', 'Hamburg', 'Germany', 53.54, 9.97], ['FXT', 'Felixstowe', 'United Kingdom', 51.96, 1.31],
  ['LEH', 'Le Havre', 'France', 49.48, 0.11], ['VLC', 'Valencia', 'Spain', 39.45, -0.32], ['GOA', 'Genoa', 'Italy', 44.4, 8.92], ['PIR', 'Piraeus', 'Greece', 37.94, 23.64], ['GDN', 'Gdańsk', 'Poland', 54.4, 18.67],
  ['MBA', 'Mombasa', 'Kenya', -4.04, 39.66], ['DAR', 'Dar es Salaam', 'Tanzania', -6.83, 39.29], ['DUR', 'Durban', 'South Africa', -29.87, 31.03], ['LOS', 'Lagos', 'Nigeria', 6.44, 3.4], ['TEM', 'Tema', 'Ghana', 5.64, 0.01], ['ALY', 'Alexandria', 'Egypt', 31.19, 29.87], ['CAS', 'Casablanca', 'Morocco', 33.6, -7.61],
  ['NYC', 'New York', 'United States', 40.67, -74.05], ['SAV', 'Savannah', 'United States', 32.12, -81.14], ['HOU', 'Houston', 'United States', 29.73, -95.02], ['LAX', 'Los Angeles', 'United States', 33.74, -118.26],
  ['YVR', 'Vancouver', 'Canada', 49.29, -123.11], ['YMQ', 'Montreal', 'Canada', 45.55, -73.52], ['ZLO', 'Manzanillo', 'Mexico', 19.07, -104.3], ['SSZ', 'Santos', 'Brazil', -23.96, -46.31], ['CLL', 'Callao', 'Peru', -12.05, -77.15], ['BUE', 'Buenos Aires', 'Argentina', -34.58, -58.37],
  ['SYD', 'Sydney', 'Australia', -33.97, 151.21], ['MEL', 'Melbourne', 'Australia', -37.83, 144.92], ['AKL', 'Auckland', 'New Zealand', -36.84, 174.78],
]

export const PORTS = list.map(([code, name, country, lat, lon]) => ({
  code, name, country,
  // Same projection as world-dots.json: longitude -180..180 across 1000, latitude 80..-59.5 down 465.
  x: Math.round(((lon + 180) / 360) * 10000) / 10,
  y: Math.round(((80 - lat) / 139.5) * 4650) / 10,
}))

export type Port = (typeof PORTS)[number]
export const ROLES = { from: 'We buy from here', to: 'We ship to here', both: 'Both' } as const
export type Role = keyof typeof ROLES
