import { ExternalLink } from 'lucide-react';

const videos: Record<string, { title: string; channel: string }> = {
  "etPgxYBNGrM": {
    "title": "O Que é IA? Inteligência Artificial Explicada Simples | IA do Zero #1",
    "channel": "Vagner Dev - Dicas de Programação"
  },
  "KxkP6Zv_7y0": {
    "title": "ep2 Fundamentos do Aprendizado de Máquina",
    "channel": "Cérebro Eletrônico IFSP"
  },
  "jp36b6J8Yd4": {
    "title": "TRILHA DA IA - BIG DATA E ANÁLISE DE DADOS COM INTELIGÊNCIA ARTIFICIAL",
    "channel": "UniFatecie - Centro Universitário"
  },
  "N4V8KEAOV-c": {
    "title": "Introdução às Redes Neurais Artificiais",
    "channel": "DIO"
  },
  "PVs9jg1XRU8": {
    "title": "O viés humano e a ética por trás da Inteligência Artificial | ANA CRISTINA | TEDxNiteroi",
    "channel": "TEDx Talks"
  }
};

export default function VideoDetails({ videoId }: { videoId: string }) {
  const video = videos[videoId];
  return (
    <div className="video-details mt-5 space-y-2">
      <p className="font-semibold leading-relaxed">{video?.title || 'Título não disponível no YouTube'}</p>
      <p className="text-sm text-muted-foreground">{video ? `Canal: ${video.channel}` : 'Canal não disponível no YouTube'}</p>
      <a href={`https://www.youtube.com/watch?v=${videoId}`} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 font-medium text-primary underline underline-offset-4" aria-label={`Assistir no YouTube: ${video?.title || videoId} (abre em nova aba)`}>
        Assistir no YouTube <ExternalLink aria-hidden="true" className="h-4 w-4" />
      </a>
    </div>
  );
}
