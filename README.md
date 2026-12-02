# Central de Estudos

Ambiente web de aprendizagem e acompanhamento para ENEM e vestibulares.

## Mapa curricular
- 1.064 tópicos e subtópicos no catálogo-base.
- Matemática, Física, Química, Biologia, História, Geografia, Português, Filosofia e Redação.
- Áreas adicionais podem ser criadas pelo usuário, assim como unidades e tópicos.
- Catálogo-base preservado; extensões pessoais ficam em armazenamento separado.

## Áreas
- Visão geral e progresso por matéria.
- Trilhas de conteúdo, busca global e status por tópico.
- Diagnóstico e registro de sessões.
- Revisões espaçadas D+1, D+7 e D+14.
- Área dedicada de Redação com trilha, histórico e notas por competência.
- Guia de estudo com ciclo de aprendizagem e regras de consolidação.
- Banco de dificuldades com classificação E1–E6, causa, ação corretiva e evidência de superação.
- Verificações formativas durante sessões: pergunta, justificativa, confiança C/D/CH e autoavaliação, com histórico próprio.
- Planejamento semanal flexível por dia, duração, matéria, tópico e tipo de bloco.
- Biblioteca de prompts especializados para diagnóstico, aula, questões, análise de erros, revisão, redação e relatório à Central.
- Exportação e importação dos dados flexíveis, além do backup de sessões e progresso.

## Módulo de Matemática e Raciocínio Lógico
- Painel de aprendizagem com indicadores de aproveitamento e retomada de avaliações interrompidas.
- 14 aulas guiadas com objetivo, explicação, exemplo, erro comum e verificação de compreensão.
- Banco inicial de 40 questões autorais, filtrável por assunto e nível.
- Prática por assunto com correção imediata e explicação.
- Simulados e diagnóstico geral sem gabarito antecipado, com navegação entre questões e correção ao finalizar.
- Trilha curricular de 21 tópicos organizada por pré-requisitos.
- Análise de lacunas por assunto, com faixas de desempenho e classificação de erros E1–E6.
- Histórico separado por diagnóstico, prática e simulado; exportação e importação de backup.
- Os dados do módulo são locais ao navegador e independentes do catálogo geral.

## Método pedagógico
A sequência de trabalho é: diagnosticar → compreender → aplicar → corrigir → revisar. Assistir a uma aula ou ler um resumo não equivale a domínio. O avanço deve ser sustentado por questões, recuperação ativa e retenção.

## Armazenamento
A aplicação principal ainda mantém os dados no navegador (localStorage); autenticação e sincronização em nuvem não foram ativadas. Os checkpoints formativos são armazenados dentro do registro de cada sessão e entram no backup existente. A pasta `supabase/` contém a migração RLS e a Edge Function autenticada para avaliação por IA. O workflow `.github/workflows/deploy-supabase.yml` prepara a implantação dessas mudanças exclusivamente no projeto dedicado `loqtbxqxvxgynjsewuzd`; ele exige os segredos `SUPABASE_ACCESS_TOKEN` e `SUPABASE_DB_PASSWORD` no GitHub Actions. Para ativar as avaliações, também são necessários `OPENAI_API_KEY` e `OPENAI_MODEL`. A implantação do backend, por si só, ainda não ativa autenticação nem sincronização do frontend. Consulte `docs/SETUP-PROFESSOR-IA.md`. O projeto Santino não é utilizado pela Central.

## Executar
Abra `index.html` em um navegador moderno. O catálogo compactado é carregado por `catalog.js`; a aplicação-base usa `app.js` e `styles.css`; os recursos flexíveis adicionais ficam em `advanced.js`.

## Publicação
GitHub Pages a partir da branch `main`, diretório raiz.
