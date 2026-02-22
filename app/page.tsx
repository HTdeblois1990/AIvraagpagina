'use client';

import { useEffect, useRef, useState } from 'react';

export default function Home() {
  const [vraag, setVraag] = useState('');
  const [antwoord, setAntwoord] = useState<string | null>(null);
  const [laden, setLaden] = useState(false);
  const [luistert, setLuistert] = useState(false);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const SpeechRecognition =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;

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

    try {
      const res = await fetch('/api/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: vraag }),
      });

      const data = await res.json();
      setAntwoord(data.answer ?? 'Geen antwoord ontvangen');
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
    </main>
  );
}
