const express = require('express');
const multer = require('multer');
const cors = require('cors');

const app = express();
const upload = multer({ dest: 'uploads/' });
app.use(cors());
app.use(express.json());

app.post('/api/recognize', upload.single('photo'), (req, res) => {
  res.json({ label: 'Pizza' });
});

app.post('/api/generate-recipe', (req, res) => {
  const { label } = req.body || {};
  const recipe = `Mock recipe for ${label || 'Unknown'}:\n\nIngredients:\n- 1 main ingredient\n- salt\n- pepper\n\nSteps:\n1) Prepare\n2) Cook\n3) Serve and enjoy`;
  res.json({ recipe });
});

app.post('/api/search-video', (req, res) => {
  const { query } = req.body || {};
  res.json({ video: { title: `How to make ${query || 'this dish'}`, url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', channel: 'ChefBot' } });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));