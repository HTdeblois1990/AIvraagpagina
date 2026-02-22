'use client';

import { useEffect, useRef, useState } from 'react';

export default function Home() {
  const [vraag, setVraag] = useState('');
  const [antwoord, setAntwoord] = useState<string | null>(null);
  const [sources, setSources] = useState<string[]>([]);
  const [laden, setLaden] = useState(false);
  const [luistert, setLuistert] = useState(false);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) return;

    const recognition = new SpeechRecognition();
    recognition.lang = 'nl-NL';
    recognition.interimResults = false;
    recognition.continuous = false;

    recognition.onstart = () => setLuistert(true);
    recognition.onend = () => setLuistert(false);

    recognition.onresult = (event: any) => {
      const text = event.results[0][0].transcript;
      setVraag(text);
    };

    recognition.onerror = () => setLuistert(false);

    recognitionRef.current = recognition;
  }, []);

  async function verstuurVraag() {
    setLaden(true);
    setAntwoord(null);
    setSources([]);

    try {
      const res = await fetch('/api/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        // ✅ stuur veldnaam die jouw route.ts verwacht
        body: JSON.stringify({ vraag }),
      });

      const data = await res.json();

      // ✅ lees veldnaam die jouw route.ts terugstuurt
      setAntwoord(data.antwoord ?? 'Geen antwoord ontvangen');

      // ✅ optioneel: bronnen (alleen als je API dit meestuurt)
      setSources(Array.isArray(data.sources) ? data.sources : []);
    } catch {
      setAntwoord('Er ging iets mis');
    } finally {
      setLaden(false);
    }
  }

  return (
    <main style={{ padding: 24, maxWidth: 800, margin: '0 auto' }}>
      <h1>AI Vraagpagina</h1>

      <textarea
        value={vraag}
        onChange={(e) => setVraag(e.target.value)}
        placeholder="Typ of spreek je vraag..."
        rows={3}
        style={{ width: '100%', padding: 12 }}
      />

      <div style={{ marginTop: 12 }}>
        <button onClick={verstuurVraag} disabled={laden || !vraag}>
          {laden ? 'Bezig...' : 'Verstuur vraag'}
        </button>

        {recognitionRef.current && (
          <button
            onClick={() => recognitionRef.current.start()}
            style={{ marginLeft: 12 }}
            disabled={luistert}
          >
            {luistert ? 'Luistert…' : '🎤 Spreek'}
          </button>
        )}
      </div>

      {antwoord && (
        <div style={{ marginTop: 24 }}>
          <h3>Antwoord</h3>
          <p>{antwoord}</p>
        </div>
      )}

      {sources.length > 0 && (
        <div style={{ marginTop: 16 }}>
          <h4>Bronnen</h4>
          <ul>
            {sources.map((s, i) => (
              <li key={i}>
                <a href={s} target="_blank" rel="noreferrer">
                  {s}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </main>
  );
}
