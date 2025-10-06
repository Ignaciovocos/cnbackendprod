// zodiacCalculator.js

const sunSignsByDate = [
  { sign: 'Capricornio', endDay: 19, month: 0 },
  { sign: 'Acuario', endDay: 18, month: 1 },
  { sign: 'Piscis', endDay: 20, month: 2 },
  { sign: 'Aries', endDay: 19, month: 3 },
  { sign: 'Tauro', endDay: 20, month: 4 },
  { sign: 'Géminis', endDay: 20, month: 5 },
  { sign: 'Cáncer', endDay: 22, month: 6 },
  { sign: 'Leo', endDay: 22, month: 7 },
  { sign: 'Virgo', endDay: 22, month: 8 },
  { sign: 'Libra', endDay: 22, month: 9 },
  { sign: 'Escorpio', endDay: 21, month: 10 },
  { sign: 'Sagitario', endDay: 21, month: 11 },
];

const zodiacSigns = [
  'Aries','Tauro','Géminis','Cáncer','Leo','Virgo',
  'Libra','Escorpio','Sagitario','Capricornio','Acuario','Piscis'
];

export function getSunSign(date) {
  const month = date.getMonth();
  const day = date.getDate();
  const sign = sunSignsByDate.find(s => month === s.month && day <= s.endDay) 
               || sunSignsByDate[month];
  return sign.sign;
}

// --- Ascendente aproximado ---
export function getAscendant(date, latitude = -34.60, longitude = -58.38) {
  // Tomamos la hora en decimal
  const hours = date.getHours() + date.getMinutes()/60;
  
  // Cada 2 horas cambia el ascendente (12 signos en 24h)
  const index = Math.floor(hours / 2) % 12;
  
  // Ajustamos por longitud: +1 signo cada ~15° oeste de Greenwich
  const longOffset = Math.floor(longitude / 15);
  const adjustedIndex = (index + longOffset + 12) % 12;

  return zodiacSigns[adjustedIndex];
}

// Para la Luna podemos seguir usando una aproximación aleatoria
export function getRandomSign() {
  const index = Math.floor(Math.random() * zodiacSigns.length);
  return zodiacSigns[index];
}
