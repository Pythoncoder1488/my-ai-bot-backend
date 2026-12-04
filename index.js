const express = require('express');
const axios = require('axios');
const cors = require('cors');
const app = express();

app.use(cors({
    origin: '*',
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

// ВСТАВЬ СЮДА СВОЙ КЛЮЧ ОТ GROQ (как его получить — в Шаге 2)
const GROQ_KEY = '';

app.post('/ask', async (req, res) => {
    const userMessage = req.body.message;
    try {
        const aiRes = await axios.post('https://api.groq.com/openai/v1/chat/completions', {
            model: "llama-3.1-8b-instant",
            messages: [
                { 
                    role: "system", 
                    content: "Ты добрый, милый и позитивный помощник. Отвечай с эмодзи, поддерживай пользователя." 
                },
                { role: "user", content: userMessage }
            ]
        }, { 
            headers: { 'Authorization': `Bearer ${GROQ_KEY}` } 
        });
        res.json({ answer: aiRes.data.choices[0].message.content });
    } catch (error) {
        res.json({ answer: "Ой, что-то пошло не так, но я всё равно тебя люблю! 😿" });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Бот готов на порту ${PORT}`));
