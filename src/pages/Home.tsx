import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Link } from 'react-router-dom';
import { LogOut, User, BarChart3, BookOpen, Brain, Database, Network, Scale, ArrowRight, Sparkles } from 'lucide-react';
import { modulePresentation } from '@/lib/module-presentation';
import exploreIALogo from '/lovable-uploads/f9c9062a-04be-46fc-9868-7031f233b593.png';

const icons = [BookOpen, Brain, Database, Network, Scale];

export default function Home() {
  const { profile, signOut } = useAuth();
  return (
    <div className="min-h-screen bg-background">
      <header className="site-header border-b bg-card">
        <div className="container mx-auto flex flex-wrap items-center justify-between gap-4 px-4 py-4">
          <Link to="/" className="flex items-center gap-3" aria-label="Explore IA — início">
            <img src={exploreIALogo} alt="" className="h-11 w-11 object-contain" />
            <span className="text-2xl font-bold tracking-tight">Explore IA<span className="block text-xs font-normal text-muted-foreground">Aprenda. Descubra. Explore.</span></span>
          </Link>
          <nav aria-label="Navegação principal" className="flex flex-wrap items-center gap-2">
            <Button variant="ghost" size="sm" asChild><Link to="/perfil"><User aria-hidden="true" /> Perfil</Link></Button>
            <Button variant="ghost" size="sm" asChild><Link to="/progresso"><BarChart3 aria-hidden="true" /> Progresso</Link></Button>
            {profile?.role === 'admin' && <Button variant="outline" size="sm" asChild><Link to="/admin">Administração</Link></Button>}
            <Button variant="outline" size="sm" onClick={signOut}><LogOut aria-hidden="true" /> Sair</Button>
          </nav>
        </div>
      </header>
      <main>
        <section className="welcome-banner">
          <div className="container mx-auto px-4 py-12 md:py-16">
            <div className="max-w-3xl space-y-5">
              <span className="welcome-eyebrow inline-flex items-center gap-2 rounded-full border px-3 py-2 text-sm"><Sparkles aria-hidden="true" className="h-4 w-4" /> Conhecimento para um novo futuro</span>
              <p className="text-sm">Olá{profile?.full_name ? `, ${profile.full_name}` : ''}! Que bom ter você aqui.</p>
              <h1 className="text-4xl font-bold tracking-tight md:text-5xl">Sua jornada na Inteligência Artificial começa aqui.</h1>
              <p className="max-w-2xl text-lg leading-relaxed">O Explore IA aproxima você da tecnologia: aprenda no seu ritmo, assista às aulas e pratique com quizzes em cinco módulos.</p>
              <Button size="lg" asChild className="welcome-cta"><Link to="/modulo/introducao">Começar minha jornada <ArrowRight aria-hidden="true" /></Link></Button>
            </div>
          </div>
        </section>
        <section aria-labelledby="modules-heading" className="container mx-auto px-4 py-10 md:py-12">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-3">
            <div><p className="mb-2 text-sm font-semibold uppercase tracking-widest text-primary">Sua trilha de aprendizado</p><h2 id="modules-heading" className="text-3xl font-bold">Explore os módulos</h2></div>
            <p className="text-sm text-muted-foreground">5 módulos · Ler, assistir e praticar</p>
          </div>
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {modulePresentation.map((module, index) => {
              const Icon = icons[index];
              return (
                <Card key={module.id} data-module={module.id} className="module-card module-theme flex flex-col overflow-hidden">
                  <CardHeader>
                    <div className="mb-4 flex items-center justify-between"><span className="module-icon"><Icon aria-hidden="true" className="h-6 w-6" /></span><span className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Módulo 0{index + 1}</span></div>
                    <CardTitle className="text-xl leading-snug">{module.title}</CardTitle>
                    <CardDescription className="leading-relaxed">{module.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="flex flex-1 flex-col gap-6">
                    <ul className="flex-1 space-y-2 text-sm text-muted-foreground">{module.topics.map(topic => <li key={topic} className="flex items-start gap-2"><span aria-hidden="true" className="module-dot mt-2" />{topic}</li>)}</ul>
                    <Button asChild className="w-full" size="lg"><Link to={`/modulo/${module.id}`} aria-label={`Começar módulo ${index + 1}: ${module.title}`}>Começar Módulo <ArrowRight aria-hidden="true" /></Link></Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
          <p className="mt-8 text-center text-sm text-muted-foreground">Um passo de cada vez. Acompanhe suas conquistas no painel de progresso.</p>
        </section>
      </main>
    </div>
  );
}
