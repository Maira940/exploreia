import { useState, useEffect } from 'react';
import { moduleDisplayName } from '@/lib/module-presentation';
import { useParams, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { ArrowLeft, CheckCircle, XCircle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';

// Função para obter o próximo módulo
const getNextModuleId = (currentModuleId: string | undefined): string => {
  const modules = ['introducao', 'fundamentos-ml', 'dados-algoritmos', 'redes-neurais', 'ia-etica'];
  const currentIndex = modules.findIndex(module => module === currentModuleId);
  return currentIndex < modules.length - 1 ? modules[currentIndex + 1] : 'introducao';
};

interface Quiz {
  id: string;
  question: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_answer: string;
  points: number;
}

interface ShuffledOption {
  value: string;
  text: string;
}

export default function Quiz() {
  const { moduleId } = useParams();
  const { user } = useAuth();
  const { toast } = useToast();
  
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [currentQuizIndex, setCurrentQuizIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState('');
  const [showResult, setShowResult] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [totalScore, setTotalScore] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showRules, setShowRules] = useState(true);
  const [shuffledOptions, setShuffledOptions] = useState<ShuffledOption[]>([]);

  // Função para embaralhar as opções
  const shuffleOptions = (quiz: Quiz) => {
    const options = [
      { value: 'a', text: quiz.option_a },
      { value: 'b', text: quiz.option_b },
      { value: 'c', text: quiz.option_c },
      { value: 'd', text: quiz.option_d }
    ];
    
    // Algoritmo Fisher-Yates para embaralhar
    for (let i = options.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [options[i], options[j]] = [options[j], options[i]];
    }
    
    return options;
  };

  // Regras do quiz baseadas no módulo
  const getQuizRules = () => {
    const totalQuestions = quizzes.length;
    const passingGrade = Math.ceil(totalQuestions * 0.6); // 60% de acerto
    const pointsPerQuestion = quizzes[0]?.points || 10;
    
    return {
      totalQuestions,
      passingGrade,
      pointsPerQuestion,
      totalPoints: totalQuestions * pointsPerQuestion,
      passingPoints: passingGrade * pointsPerQuestion
    };
  };

  useEffect(() => {
    fetchQuizzes();
  }, [moduleId]);

  useEffect(() => {
    if (quizzes.length > 0 && !showRules) {
      const currentQuiz = quizzes[currentQuizIndex];
      setShuffledOptions(shuffleOptions(currentQuiz));
    }
  }, [currentQuizIndex, quizzes, showRules]);

  const fetchQuizzes = async () => {
    try {
      const { data, error } = await supabase
        .from('quizzes')
        .select('*')
        .eq('module_name', moduleId);

      if (error) throw error;
      setQuizzes(data || []);
    } catch (error: any) {
      toast({
        title: "Erro",
        description: "Não foi possível carregar o quiz",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerSubmit = async () => {
    if (!selectedAnswer || !user) return;

    const currentQuiz = quizzes[currentQuizIndex];
    const correct = selectedAnswer === currentQuiz.correct_answer;
    setIsCorrect(correct);
    setShowResult(true);

    if (correct) {
      const newScore = totalScore + currentQuiz.points;
      setTotalScore(newScore);
      
      toast({
        title: "Parabéns, você acertou! 🎉",
        description: `+${currentQuiz.points} pontos`,
      });

      // Update progress in database
      try {
        await supabase
          .from('progress')
          .upsert(
            {
              user_id: user.id,
              module_name: moduleId,
              score: newScore,
              is_completed: currentQuizIndex === quizzes.length - 1,
              completed_at: currentQuizIndex === quizzes.length - 1 ? new Date().toISOString() : null,
            },
            { onConflict: 'user_id,module_name' }
          );
      } catch (error: any) {
        console.error('Error updating progress:', error);
      }
    } else {
      toast({
        title: "Resposta incorreta",
        description: "Tente novamente",
        variant: "destructive",
      });
    }
  };

  const nextQuestion = () => {
    if (currentQuizIndex < quizzes.length - 1) {
      setCurrentQuizIndex(currentQuizIndex + 1);
      setSelectedAnswer('');
      setShowResult(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Carregando quiz...</p>
      </div>
    );
  }

  if (quizzes.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md">
          <CardContent className="text-center p-6">
            <p>Nenhum quiz encontrado para este módulo</p>
            <Button asChild className="mt-4">
              <Link to="/">Voltar ao início</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const currentQuiz = quizzes[currentQuizIndex];
  const isLastQuestion = currentQuizIndex === quizzes.length - 1;
  const rules = getQuizRules();

  // Tela de regras antes do quiz
  if (showRules) {
    return (
      <div data-module={moduleId} className="quiz-page module-theme min-h-screen bg-background">
        <header className="border-b">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="sm" asChild>
                <Link to={`/modulo/${moduleId}`}>
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Voltar
                </Link>
              </Button>
              <h1 className="text-2xl font-bold">Quiz — {moduleDisplayName(moduleId)}</h1>
            </div>
          </div>
        </header>

        <main className="container mx-auto px-4 py-8">
          <div className="max-w-2xl mx-auto">
            <Card>
              <CardHeader>
                <CardTitle className="text-center">📋 Regras do Quiz</CardTitle>
                <CardDescription className="text-center">
                  Leia atentamente antes de começar
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="p-4 bg-primary/10 rounded-lg">
                    <h3 className="font-semibold text-lg mb-2">📊 Pontuação</h3>
                    <ul className="space-y-1 text-sm">
                      <li>• Cada questão vale <strong>{rules.pointsPerQuestion} pontos</strong></li>
                      <li>• Total de pontos: <strong>{rules.totalPoints} pontos</strong></li>
                      <li>• Apenas respostas corretas pontuam</li>
                    </ul>
                  </div>
                  
                  <div className="p-4 bg-secondary/10 rounded-lg">
                    <h3 className="font-semibold text-lg mb-2">✅ Aprovação</h3>
                    <ul className="space-y-1 text-sm">
                      <li>• Total de questões: <strong>{rules.totalQuestions}</strong></li>
                      <li>• Mínimo para aprovação: <strong>{rules.passingGrade} questões</strong></li>
                      <li>• Pontos mínimos: <strong>{rules.passingPoints} pontos</strong></li>
                    </ul>
                  </div>
                </div>

                <div className="p-4 bg-muted rounded-lg">
                  <h3 className="font-semibold text-lg mb-2">📝 Instruções</h3>
                  <ul className="space-y-1 text-sm">
                    <li>• Leia cada questão com atenção</li>
                    <li>• Escolha apenas uma alternativa por questão</li>
                    <li>• Você receberá feedback imediato após cada resposta</li>
                    <li>• Não é possível voltar para questões anteriores</li>
                    <li>• Seu progresso será salvo automaticamente</li>
                  </ul>
                </div>

                <div className="flex gap-4">
                  <Button 
                    onClick={() => setShowRules(false)}
                    className="flex-1"
                    size="lg"
                  >
                    🚀 Começar Quiz
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div data-module={moduleId} className="quiz-page module-theme min-h-screen bg-background">
      <header className="border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" asChild>
              <Link to={`/modulo/${moduleId}`}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Voltar
              </Link>
            </Button>
            <h1 className="text-2xl font-bold">Quiz — {moduleDisplayName(moduleId)}</h1>
            <span className="text-sm text-muted-foreground">
              {currentQuizIndex + 1} de {quizzes.length}
            </span>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle>Questão {currentQuizIndex + 1}</CardTitle>
              <CardDescription>
                Escolha a alternativa correta
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <h3 id="quiz-question" className="text-lg font-medium">{currentQuiz.question}</h3>
              
              <RadioGroup
                aria-labelledby="quiz-question"
                key={currentQuizIndex}
                value={selectedAnswer}
                onValueChange={setSelectedAnswer}
                disabled={showResult}
              >
                {shuffledOptions.map((option, index) => (
                  <div key={`${option.value}-${index}`} className="quiz-option">
                    <RadioGroupItem value={option.value} id={option.value} />
                    <Label htmlFor={option.value} className="flex-1 cursor-pointer">
                      {String.fromCharCode(97 + index)}) {option.text}
                    </Label>
                    {showResult && currentQuiz.correct_answer === option.value && (
                      <span className="text-sm font-semibold text-success">✓ Correta</span>
                    )}
                    {showResult && selectedAnswer === option.value && currentQuiz.correct_answer !== option.value && (
                      <span className="text-sm font-semibold text-danger">✗ Incorreta</span>
                    )}
                  </div>
                ))}
              </RadioGroup>

              {showResult && <p role="status" aria-live="polite" className={`rounded-lg border p-4 font-semibold ${isCorrect ? 'text-success bg-success-soft' : 'text-danger bg-danger-soft'}`}>{isCorrect ? `Parabéns, você acertou! +${currentQuiz.points} pontos` : 'Resposta incorreta.'}</p>}
              <div className="flex flex-wrap gap-4">
                {!showResult ? (
                  <Button 
                    onClick={handleAnswerSubmit}
                    disabled={!selectedAnswer}
                    className="flex-1"
                  >
                    Confirmar Resposta
                  </Button>
                ) : (
                  <>
                    {!isLastQuestion ? (
                      <Button onClick={nextQuestion} className="flex-1">
                        Próxima Questão
                      </Button>
                    ) : (
                      <div className="flex gap-2 w-full">
                        <Button asChild className="flex-1">
                          <Link to="/progresso">
                            Ver Progresso
                          </Link>
                        </Button>
                        {totalScore >= rules.passingPoints && (
                          <Button asChild variant="outline" className="flex-1">
                            <Link to={`/modulo/${getNextModuleId(moduleId)}`}>
                              Próximo Módulo
                            </Link>
                          </Button>
                        )}
                      </div>
                    )}
                  </>
                )}
              </div>

              {totalScore > 0 && (
                <div className="text-center p-4 bg-muted rounded-lg">
                  <p className="font-medium">Pontuação atual: {totalScore} pontos</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}