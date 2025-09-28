import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 10000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const WEB_APP_URL = process.env.WEB_APP_URL || 'https://script.google.com/macros/s/AKfycby4oEWTxyVzBSVwbvtXyQECBw9bFq6kXcjPXgd0UX02GDUtLjjB2f0NphSX_4sSPLxi/exec';
const YANDEX_GEOCODE_API_KEY = '43d28708-e6a2-4bb4-a744-843ffe666bd5';

// Функция для геокодирования координат в адрес
async function geocodeCoordinates(coordinates) {
  try {
    const [lat, lng] = coordinates.split(' ').map(coord => parseFloat(coord));
    
    const response = await fetch(
      `https://geocode-maps.yandex.ru/1.x/?format=json&apikey=${YANDEX_GEOCODE_API_KEY}&geocode=${lng},${lat}`
    );
    
    const data = await response.json();
    
    if (data.response && data.response.GeoObjectCollection) {
      const featureMember = data.response.GeoObjectCollection.featureMember;
      if (featureMember.length > 0) {
        const address = featureMember[0].GeoObject.metaDataProperty.GeocoderMetaData.text;
        return address;
      }
    }
    
    return null;
  } catch (error) {
    console.error('Geocoding error:', error);
    return null;
  }
}

async function saveToGoogleSheets(actData) {
  try {
    console.log('Saving to Google Sheets:', actData);
    
    // Если есть координаты, но нет местоположения - пытаемся определить адрес
    if (actData.product.coordinates && (!actData.product.location || actData.product.location.includes('Краснодарский край'))) {
      const address = await geocodeCoordinates(actData.product.coordinates);
      if (address) {
        actData.product.location = address;
        console.log('Auto-detected location:', address);
      }
    }
    
    const response = await fetch(WEB_APP_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(actData)
    });
    
    const result = await response.json();
    console.log('Google Sheets response:', result);
    
    return result;
    
  } catch (error) {
    console.error('Error saving to Google Sheets:', error);
    return { success: false, error: error.message };
  }
}

async function loadFromGoogleSheets() {
  try {
    const response = await fetch(WEB_APP_URL);
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const acts = await response.json();
    console.log('Loaded acts from Google Sheets:', acts.length);
    
    return Array.isArray(acts) ? acts : [];
    
  } catch (error) {
    console.error('Error loading from Google Sheets:', error);
    return [];
  }
}

// API для геокодирования координат
app.get('/api/geocode', async (req, res) => {
  try {
    const { coordinates } = req.query;
    
    if (!coordinates) {
      return res.status(400).json({ error: 'Coordinates parameter is required' });
    }
    
    const address = await geocodeCoordinates(coordinates);
    
    if (address) {
      res.json({ success: true, address: address });
    } else {
      res.json({ success: false, message: 'Address not found' });
    }
    
  } catch (error) {
    console.error('Geocoding API error:', error);
    res.status(500).json({ error: 'Geocoding failed' });
  }
});

app.get('/api/acts', async (req, res) => {
  try {
    const acts = await loadFromGoogleSheets();
    res.json(acts);
  } catch (error) {
    res.status(500).json({ error: 'Failed to get acts' });
  }
});

app.post('/api/acts', async (req, res) => {
  try {
    const actData = req.body;
    
    const existingActs = await loadFromGoogleSheets();
    const lastActNumber = existingActs.length > 0 ? 
      Math.max(...existingActs.map(a => parseInt(a.actNumber) || 0)) : 382;
    const newActNumber = (lastActNumber + 1).toString();
    
    const completeAct = {
      ...actData,
      actNumber: newActNumber,
      created: new Date().toLocaleString('ru-RU'),
      id: Date.now().toString()
    };
    
    const saveResult = await saveToGoogleSheets(completeAct);
    
    if (saveResult.success) {
      res.json({
        ...completeAct, 
        savedToGoogle: true,
        message: saveResult.message || 'Акт успешно сохранен в Google Таблицу'
      });
    } else {
      res.json({
        ...completeAct,
        savedToGoogle: false,
        message: 'Акт сохранен локально (ошибка Google Таблицы)'
      });
    }
    
  } catch (error) {
    res.status(500).json({ error: 'Failed to save act' });
  }
});

app.get('/api/next-act-number', async (req, res) => {
  try {
    const existingActs = await loadFromGoogleSheets();
    const lastActNumber = existingActs.length > 0 ? 
      Math.max(...existingActs.map(a => parseInt(a.actNumber) || 0)) : 382;
    const nextNumber = (lastActNumber + 1).toString();
    
    res.json({ nextActNumber: nextNumber });
  } catch (error) {
    res.json({ nextActNumber: "383" });
  }
});

app.get('/api/health', async (req, res) => {
  try {
    const acts = await loadFromGoogleSheets();
    res.json({ 
      status: 'OK', 
      serverTime: new Date().toISOString(),
      totalActs: acts.length,
      webAppUrl: WEB_APP_URL
    });
  } catch (error) {
    res.status(500).json({ 
      status: 'ERROR',
      error: error.message 
    });
  }
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`🚀 Сервер запущен на порту ${PORT}`);
});