# Conexão do Professor IA — avaliações formativas

## Estado atual

A interface de sessões permite registrar verificações durante o estudo. Cada checkpoint guarda pergunta, resposta/justificativa, confiança C/D/CH, autoavaliação e contexto curricular. Os registros continuam no armazenamento local do navegador.

A avaliação automática está preparada no backend, mas não está ativa no frontend: ainda faltam autenticação Supabase na aplicação, chamada autenticada da Edge Function e sincronização dos dados locais. A interface não deve fingir que uma avaliação foi realizada.

## Projeto dedicado

O projeto de destino desta configuração é **Central de Estudos**, Project ID `loqtbxqxvxgynjsewuzd`. Não altere nem utilize o projeto Santino.

A migração `supabase/migrations/202612020001_learning_assessments.sql` cria a tabela `learning_assessments`, com Row Level Security por usuário. A função `evaluate-learning-checkpoint` exige JWT válido, avalia a resposta via OpenAI Responses API e persiste o resultado no contexto autenticado.

## Implantação pelo GitHub Actions

O workflow `.github/workflows/deploy-supabase.yml` aplica as migrações e implanta a Edge Function no projeto dedicado. Ele pode ser executado manualmente em **GitHub → Actions → Deploy Central de Estudos to Supabase → Run workflow**, ou automaticamente quando arquivos da pasta `supabase/` forem alterados na branch `main`.

Configure estes valores em **GitHub → Settings → Secrets and variables → Actions → New repository secret**:

- `SUPABASE_ACCESS_TOKEN`: access token pessoal criado no painel Supabase.
- `SUPABASE_DB_PASSWORD`: senha do banco definida ao criar o projeto.
- `OPENAI_API_KEY`: chave da API OpenAI. A API é cobrada separadamente do plano ChatGPT.
- `OPENAI_MODEL`: identificador de um modelo habilitado para a conta da API e compatível com Responses API.

Os dois primeiros são necessários para aplicar migrações e implantar a função. Os dois últimos são necessários para a função efetivamente avaliar respostas. Se os segredos OpenAI estiverem ausentes, o workflow implanta a função, mas a avaliação responderá que a configuração do servidor está incompleta.

O workflow fixa explicitamente o Project ID `loqtbxqxvxgynjsewuzd`; isso evita apontar acidentalmente para a Santino. Não coloque tokens, senha do banco, chave OpenAI, service-role key ou secret key no repositório, no código do navegador ou nesta documentação.

## O que ainda falta para ativar na aplicação

1. Configurar URL e publishable key do projeto dedicado no frontend.
2. Implementar autenticação Supabase na aplicação.
3. Enviar checkpoints autenticados para a Edge Function e exibir a avaliação real.
4. Definir e testar a sincronização dos demais dados de estudo hoje guardados em localStorage.
5. Testar RLS, sessão expirada, reenvio idempotente e erros do serviço.

A chave publishable pode ser usada no cliente. Chaves secret/service-role e a chave OpenAI devem permanecer exclusivamente no servidor. Até que os itens acima sejam concluídos e testados, a Central continua operando com seus dados locais e backups atuais.
