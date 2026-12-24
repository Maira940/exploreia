import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Contrast, Minus, Plus, RotateCcw, Accessibility } from 'lucide-react';

function readPreferences() {
  try {
    const saved = JSON.parse(localStorage.getItem('explore-ia-accessibility') || '{}');
    return { fontSize: [100, 112.5, 125, 137.5, 150].includes(saved.fontSize) ? saved.fontSize : 100, contrast: saved.contrast === true };
  } catch { return { fontSize: 100, contrast: false }; }
}

export default function AccessibilityControls() {
  const [preferences, setPreferences] = useState(readPreferences);
  const [librasError, setLibrasError] = useState(false);
  useEffect(() => {
    document.documentElement.style.fontSize = `${preferences.fontSize}%`;
    document.documentElement.classList.toggle('high-contrast', preferences.contrast);
    try { localStorage.setItem('explore-ia-accessibility', JSON.stringify(preferences)); } catch { /* Preferências continuam válidas nesta visita. */ }
  }, [preferences]);
  useEffect(() => {
    if (document.getElementById('vlibras-script')) return;
    const script = document.createElement('script');
    script.id = 'vlibras-script';
    script.src = 'https://vlibras.gov.br/app/vlibras-plugin.js';
    script.async = true;
    script.onerror = () => setLibrasError(true);
    document.body.appendChild(script);
  }, []);
  return (
    <>
      <a className="skip-link" href="#conteudo-principal">Pular para o conteúdo</a>
      <div className="accessibility-bar">
        <div className="container flex flex-wrap items-center justify-between gap-2 px-4 py-2">
          <span className="inline-flex items-center gap-2 text-sm font-medium"><Accessibility aria-hidden="true" className="h-4 w-4" /> Acessibilidade</span>
          <div role="group" aria-label="Preferências de acessibilidade" className="flex flex-wrap items-center gap-1">
            <Button size="sm" variant="ghost" aria-label="Diminuir fonte" disabled={preferences.fontSize === 100} onClick={() => setPreferences(p => ({ ...p, fontSize: p.fontSize - 12.5 }))}><Minus aria-hidden="true" /> A−</Button>
            <span className="min-w-12 text-center text-sm" role="status" aria-label="Tamanho da fonte">{preferences.fontSize}%</span>
            <Button size="sm" variant="ghost" aria-label="Aumentar fonte" disabled={preferences.fontSize === 150} onClick={() => setPreferences(p => ({ ...p, fontSize: p.fontSize + 12.5 }))}><Plus aria-hidden="true" /> A+</Button>
            <Button size="sm" variant="outline" aria-pressed={preferences.contrast} onClick={() => setPreferences(p => ({ ...p, contrast: !p.contrast }))}><Contrast aria-hidden="true" /> Alto contraste</Button>
            <Button size="sm" variant="ghost" aria-label="Restaurar preferências" onClick={() => setPreferences({ fontSize: 100, contrast: false })}><RotateCcw aria-hidden="true" /></Button>
          </div>
          {librasError && <p role="status" className="text-sm">VLibras indisponível no momento. Tente recarregar a página.</p>}
        </div>
      </div>
    </>
  );
}
