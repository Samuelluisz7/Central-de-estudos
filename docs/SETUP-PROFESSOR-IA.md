# Conexão do Professor IA — avaliações formativas

## Estado atual

A interface de sessões já permite registrar várias verificações durante o estudo. Cada checkpoint guarda a pergunta, a justificativa do estudante, o código de confiança (C/D/CH), a autoavaliação e o contexto curricular. Os registros permanecem no armazenamento local atual do navegador.

A avaliação automática ainda não está ativa. O frontend atual não possui autenticação Supabase nem sincronização remota; por isso, não deve enviar respostas para uma função pública nem fingir que o Professor IA avaliou uma resposta.

## Projeto Supabase

**Não reutilize o projeto chamado Santino.** Ele contém tabelas e funções da loja anterior. Crie ou indique um projeto separado, dedicado à Central de Estudos, antes de aplicar a migração.

A pasta `supabase/migrations` contém o esquema da tabela `learning_assessments`, com Row Level Security por usuário. A função `evaluate-learning-checkpoint` exige JWT válido e grava os resultados usando o contexto autenticado do usuário.

## Segredos no projeto dedicado

Configure no Supabase Edge Function Secrets:

- `OPENAI_API_KEY`: chave da API OpenAI.
- `OPENAI_MODEL`: modelo habilitado para a API Responses.
- `ALLOWED_ORIGINS`: origens autorizadas, separadas por vírgula. Exemplo: `https://samuelluisz7.github.io,http://localhost:5500`.

O projeto Supabase injeta `SUPABASE_URL` e as chaves publishable/anon. Não coloque `OPENAI_API_KEY`, secret key ou service-role key no GitHub nem no navegador.

## Ordem de ativação

1. Criar/selecionar um projeto Supabase exclusivo da Central.
2. Aplicar a migração SQL.
3. Configurar os segredos da Edge Function.
4. Implantar `evaluate-learning-checkpoint`.
5. Implementar autenticação Supabase no frontend e a chamada autenticada da função.
6. Migrar, com confirmação e validação, os registros locais para o banco remoto.
7. Testar isolamento RLS, reenvio idempotente, erros de autenticação e avaliação com C/D/CH.

A função usa a API Responses da OpenAI. A chave da OpenAI fica somente no ambiente seguro da função, nunca no HTML ou no JavaScript público.
