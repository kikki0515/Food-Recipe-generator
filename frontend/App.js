import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

export default function App() {
  const [photo, setPhoto] = useState(null);
  const [label, setLabel] = useState('');
  const [recipe, setRecipe] = useState('');
  const [video, setVideo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [bgEnabled, setBgEnabled] = useState(true);
  const containerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (photo) URL.revokeObjectURL(photo);
    };
  }, [photo]);

  const handleUpload = async (e) => {
    const file = e?.target?.files?.[0];
    if (!file) return;
    if (photo) URL.revokeObjectURL(photo);
    setPhoto(URL.createObjectURL(file));
    setLoading(true);

    const fd = new FormData();
    fd.append('photo', file);

    try {
      const res = await fetch('http://localhost:5000/api/recognize', { method: 'POST', body: fd });
      if (!res.ok) throw new Error('recognize failed');
      const data = await res.json();
      const detected = (data && data.label) ? data.label : 'Unknown';
      setLabel(detected);
      await fetchRecipe(detected);
      await fetchVideo(detected + ' recipe');
    } catch (err) {
      console.error(err);
      setLabel('Error');
      setRecipe('Could not detect food.');
      setVideo(null);
    } finally {
      setLoading(false);
    }
  };

  const fetchRecipe = async (detectedLabel) => {
    try {
      const res = await fetch('http://localhost:5000/api/generate-recipe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ label: detectedLabel })
      });
      if (!res.ok) throw new Error('generate recipe failed');
      const data = await res.json();
      if (data && data.recipe) setRecipe(data.recipe);
      else if (typeof data === 'string') setRecipe(data);
      else setRecipe('No recipe returned');
    } catch (err) {
      console.error(err);
      setRecipe('Error generating recipe');
    }
  };

  const fetchVideo = async (query) => {
    try {
      const res = await fetch('http://localhost:5000/api/search-video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query })
      });
      if (!res.ok) throw new Error('youtube search failed');
      const data = await res.json();
      if (data && data.video) setVideo(data.video);
      else setVideo(null);
    } catch (err) {
      console.error(err);
      setVideo(null);
    }
  };

  return (
    <div ref={containerRef} className="min-h-screen relative overflow-hidden bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900">
      <div className="relative z-10 max-w-5xl mx-auto p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <motion.h1 initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="text-4xl font-extrabold text-white drop-shadow-lg">🍽️ RecipeVision</motion.h1>
            <div className="text-sm text-white/80">Snap a photo — get a recipe + tutorial</div>
          </div>

          <div className="flex items-center gap-2">
            <button onClick={() => setBgEnabled(e => !e)} className="px-3 py-2 rounded bg-white/10 text-white">{bgEnabled ? 'Disable BG' : 'Enable BG'}</button>
            <button onClick={() => { setPhoto(null); setLabel(''); setRecipe(''); setVideo(null); }} className="px-3 py-2 rounded bg-white/10 text-white">Clear</button>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <div className="md:col-span-2 bg-white/5 p-5 rounded-xl backdrop-blur shadow-lg">
            <label className="block text-sm mb-2 text-white/90">Choose a photo</label>
            <input type="file" accept="image/*" onChange={handleUpload} className="mb-4" />

            {loading && <div className="text-white/80 mb-3">Analyzing…</div>}

            {photo ? (
              <motion.img src={photo} alt="uploaded" className="w-full max-h-96 object-cover rounded-lg mb-3 border-4 border-white/10" initial={{ opacity: 0.8, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} />
            ) : (
              <div className="w-full h-64 rounded-lg flex items-center justify-center bg-white/5 text-white/70 mb-3">No photo yet</div>
            )}

            <div className="text-white/90 mb-2">Detected: <span className="font-semibold">{label || '—'}</span></div>

            {recipe && (
              <div className="mt-4 bg-white p-4 rounded text-black max-h-72 overflow-auto">
                <h3 className="font-semibold">Recipe</h3>
                <pre className="whitespace-pre-wrap text-sm mt-2">{recipe}</pre>
              </div>
            )}
          </div>

          <div className="bg-white/5 p-5 rounded-xl backdrop-blur shadow-lg">
            <h3 className="text-white font-semibold mb-2">Video & Extras</h3>

            {video ? (
              <div>
                <a href={video.url} target="_blank" rel="noopener noreferrer" className="text-blue-300 underline">{video.title}</a>
                <div className="text-sm text-white/80 mt-2">Channel: {video.channel || 'Unknown'}</div>
              </div>
            ) : (
              <div className="text-white/70">No video found yet</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}