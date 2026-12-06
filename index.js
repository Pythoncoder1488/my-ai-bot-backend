const express = require('express');
const axios = require('axios');
const cors = require('cors');
const DDG = require('duck-duck-scrape'); // Новая библиотека
const app = express();

app.use((req, res, next) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    if (req.method === 'OPTIONS') return res.sendStatus(200);
    next();
});
app.use(express.json());

const ZVENO_KEY = process.env.ZVENO_KEY;

// --- ОБЫЧНЫЙ ЧАТ (ТУТ БЕЗ ИЗМЕНЕНИЙ) ---
app.post('/ask', async (req, res) => {
    const userMessage = req.body.message;
    if (!ZVENO_KEY) return res.json({ answer: "Ошибка: Ключ ZVENO_KEY не добавлен!" });
    try {
        const aiRes = await axios.post('https://api.zveno.ai/v1/chat/completions', {
            model: "nvidia/nemotron-3-ultra-550b-a55b:free", 
            messages: [
                { role: "system", content: "Ты добрый, милый и позитивный помощник. Отвечай коротко и с эмодзи." },
                { role: "user", content: userMessage }
            ]
        }, { headers: { 'Authorization': `Bearer ${ZVENO_KEY}`, 'Content-Type': 'application/json' } });
        res.json({ answer: aiRes.data.choices[0].message.content });
    } catch (error) {
        res.json({ answer: "ОШИБКА: " + (error.response ? JSON.stringify(error.response.data) : error.message) });
    }
});

// --- ПОИСК В DUCKDUCKGO + ОБЗОР ОТ ИИ ---
app.post('/search', async (req, res) => {
    const userQuery = req.body.message;
    if (!ZVENO_KEY) return res.json({ answer: "Ошибка: Ключ ZVENO_KEY не добавлен!" });

    try {
        // 1. Ищем через DuckDuckGo
        const searchResults = await DDG.search(userQuery, {
            safeSearch: DDG.SafeSearchType.STRICT
        });

        if (!searchResults || searchResults.noResults || !searchResults.results.length) {
            return res.json({ answer: "Поиск не дал результатов. Попробуй переформулировать вопрос." });
        }

        // 2. Собираем текст из топ-5 результатов
        const context = searchResults.results.slice(0, 5).map(r => r.snippet).join("\n\n");

        // 3. Отправляем в ZvenoAI для обзора
        const aiRes = await axios.post('https://api.zveno.ai/v1/chat/completions', {
            model: "nvidia/nemotron-3-ultra-550b-a55b:free",
            messages: [
                { role: "system", content: "Ты поисковый ассистент. Сделай краткий обзор на основе этих сниппетов из поиска. Отвечай четко и по делу." },
                { role: "user", content: `Вопрос: ${userQuery}\n\nНайденная информация:\n${context}` }
            ]
        }, { headers: { 'Authorization': `Bearer ${ZVENO_KEY}`, 'Content-Type': 'application/json' } });

        res.json({ answer: aiRes.data.choices[0].message.content });
    } catch (error) {
        console.error("SEARCH ERROR:", error);
        res.json({ answer: "ОШИБКА ПОИСКА: " + error.message });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, "0.0.0.0", () => {
  console.log(`Бот готов на порту ${PORT}`);
});
