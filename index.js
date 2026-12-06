const express = require('express');
const axios = require('axios');
const cors = require('cors');
const app = express();

app.use((req, res, next) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    if (req.method === 'OPTIONS') {
        return res.sendStatus(200);
    }
    next();
});
app.use(express.json());

// Ключ берем из настроек Railway
const ZVENO_KEY = process.env.ZVENO_KEY;

app.post('/ask', async (req, res) => {
    const userMessage = req.body.message;
    
    if (!ZVENO_KEY) {
        return res.json({ answer: "Ошибка: Ключ ZVENO_KEY не добавлен в Railway!" });
    }

    try {
        const aiRes = await axios.post('https://api.zveno.ai/v1/chat/completions', {
            // Бесплатная модель ZvenoAI
            model: "nvidia/nemotron-4-340b-instruct:free", 
            messages: [
                { 
                    role: "system", 
                    content: "Ты добрый, милый и позитивный помощник. Отвечай с эмодзи и поддержкой, как лучший друг. Отвечай коротко." 
                },
                { role: "user", content: userMessage }
            ]
        }, { 
            headers: { 
                'Authorization': `Bearer ${ZVENO_KEY}`,
                'Content-Type': 'application/json'
            } 
        });
        
        res.json({ answer: aiRes.data.choices[0].message.content });
    } catch (error) {
        console.error("REAL ERROR:", error.response ? error.response.data : error.message);
        res.json({ answer: "ОШИБКА: " + (error.response ? JSON.stringify(error.response.data) : error.message) });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, "0.0.0.0", () => {
  console.log(`Бот готов на порту ${PORT}`);
});
