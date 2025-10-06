import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { generateAstralReport } from './pdfGenerator.js';
import OpenAI from "openai";
import { getSunSign, getRandomSign, getAscendant } from './zodiacCalculator.js';

dotenv.config();

const app = express();
const port = process.env.PORT || 3001;

// Inicializar cliente OpenAI
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const allowedOrigins = [
  'https://cartanalv1.vercel.app',
  'https://www.cartanalv1.vercel.app',
  'https://www.cartanatal.ar',
  'https://cartanatal.ar',
  'http://localhost:3000',
  'http://localhost:5173',
  'http://localhost:4200',
  'http://localhost:8080'
];

const corsOptions = {
  origin: function (origin, callback) {
    console.log('>>> ORIGEN DE LA PETICIÓN RECIBIDA:', origin);
    if (allowedOrigins.indexOf(origin) !== -1 || !origin) {
      callback(null, true);
    } else {
      callback(new Error('No permitido por la política de CORS'));
    }
  }
};

app.use(cors(corsOptions));
app.use(express.json());

app.get('/', (req, res) => {
  res.status(200).send('¡El backend de Carta Natal está vivo y coleando!');
});

// --- FUNCIÓN OPENAI ---
const callChatGPTAPI = async (prompt) => {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: "Eres un astrólogo experto que genera interpretaciones claras, profundas y fáciles de entender." },
        { role: "user", content: prompt },
      ],
      temperature: 0.7,
    });

    return response.choices[0].message.content;
  } catch (error) {
    console.error("Error al contactar la API de OpenAI:", error);
    throw new Error(error.message);
  }
};

// --- ENDPOINT DE CÁLCULO + INTERPRETACIÓN ---
app.post('/api/interpret', async (req, res) => {
  try {
    const { userData } = req.body;
    if (!userData || !userData.date || !userData.time) {
      return res.status(400).json({ error: 'Faltan datos de nacimiento para el cálculo.' });
    }

    const birthDate = new Date(`${userData.date}T${userData.time}:00`);

    // --- SIGNOS PRINCIPALES ---
    const signs = {
      sun: getSunSign(birthDate),
      moon: getRandomSign(),
      ascendant: getAscendant(birthDate),
      mercury: getRandomSign(),
      venus: getRandomSign(),
      mars: getRandomSign(),
      jupiter: getRandomSign(),
      saturn: getRandomSign(),
      uranus: getRandomSign(),
      neptune: getRandomSign(),
      pluto: getRandomSign(),
    };

    // --- MOCK DE CASAS (1 a 12) ---
    const houses = Array.from({ length: 12 }, () => getRandomSign());

    const prompt = `
      Genera una interpretación personalizada de carta natal.
      Los datos de la persona son:
      - Signo Solar: ${signs.sun}
      - Signo Lunar: ${signs.moon}
      - Ascendente: ${signs.ascendant}

      Explica cómo se combinan estas energías,
      qué impacto tienen en la personalidad,
      fortalezas, desafíos y consejos prácticos.
      El tono debe ser cálido, inspirador y fácil de entender.
    `;

    const interpretation = await callChatGPTAPI(prompt);

    res.status(200).json({
      signs,
      houses,
      interpretation,
    });

  } catch (error) {
    console.error("Error en /api/interpret:", error);
    res.status(500).json({ error: 'Hubo un error al generar la interpretación.' });
  }
});

// --- ENDPOINT DE GENERACIÓN DE PDF ---
app.post('/api/download', (req, res) => {
  const { text, name } = req.body;
  if (!text || !name) {
    return res.status(400).send('Falta texto o nombre para generar el PDF.');
  }
  try {
    generateAstralReport(text, name, res);
  } catch (error) {
    console.error("Error al iniciar la generación del PDF:", error);
    res.status(500).send("Hubo un error al generar el PDF.");
  }
});

app.listen(port, '0.0.0.0', () => {
  console.log(`🚀 Servidor corriendo en el puerto ${port}`);
});
