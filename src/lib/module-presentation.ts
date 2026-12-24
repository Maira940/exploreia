// Identificadores existentes; apenas nomes, cores e conteúdos de apresentação.
export const modulePresentation = [
  { id: 'introducao', title: 'Introdução à IA', description: 'Seu primeiro passo no universo da Inteligência Artificial.', topics: ['O que é Inteligência Artificial', 'História e evolução da IA', 'Aplicações no dia a dia', 'Conceitos fundamentais'] },
  { id: 'fundamentos-ml', title: 'Fundamentos do ML', description: 'Entenda como as máquinas aprendem com exemplos.', topics: ['Diferença entre IA, ML e Deep Learning', 'Tipos de aprendizado de máquina', 'Algoritmos básicos', 'Exercício situacional'] },
  { id: 'dados-algoritmos', title: 'Dados e Algoritmos', description: 'Explore os dados que transformam informação em decisões.', topics: ['Importância dos dados na IA', 'Algoritmos fundamentais', 'Análise de dados', 'Exercício de organização'] },
  { id: 'redes-neurais', title: 'Redes Neurais', description: 'Conheça a estrutura e o funcionamento das redes neurais.', topics: ['Introdução a redes neurais', 'Estrutura e funcionamento', 'Como as redes neurais aprendem', 'Exercício explicativo'] },
  { id: 'ia-etica', title: 'IA e Ética', description: 'Reflita sobre o impacto da IA e seu uso responsável.', topics: ['Viés algorítmico e impactos sociais', 'Questões éticas no uso da IA', 'Diretrizes para uso responsável', 'Formulário opinativo'] },
];
export function moduleDisplayName(id: string | undefined) {
  const index = modulePresentation.findIndex(module => module.id === id);
  return index < 0 ? id : `Módulo ${index + 1}: ${modulePresentation[index].title}`;
}
