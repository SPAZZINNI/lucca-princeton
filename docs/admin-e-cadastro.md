# Administração e cadastro — preparação

## Estado verificado
- Site público estático no Vercel, sem painel administrativo nem banco de conteúdo.
- Cadastro Brevo implementado, mas desativado por falta de configuração real.
- Conta Brevo verificada por telefone; a tela de criação da chave API continua aberta. Nenhuma chave foi criada pelo assistente.
- Nenhum número WhatsApp Business foi informado ou conectado.

## Estrutura proposta
- `/admin`: área reservada, com login pelo Supabase Auth.
- Banco e arquivos no Supabase; autorização no banco por administradores identificados, com Row Level Security. O navegador não recebe chaves de serviço.
- Escopo de notícias, agenda e acervo ainda depende da confirmação da família.
- O conteúdo público só deve ler registros publicados; rascunhos permanecem privados.
- A lista de assinantes e os consentimentos continuam na Brevo. Não copiar dados pessoais para arquivos públicos do repositório.
- Campanhas devem respeitar consentimentos e descadastros por canal; publicar conteúdo não deve disparar mensagens automaticamente.

## Dependências antes da ativação
1. Confirmar quais módulos serão administrados e o e-mail autorizado para acesso.
2. Conectar o projeto Supabase e definir os administradores explicitamente. Nenhum visitante pode se promover a administrador.
3. Criar pessoalmente a chave Brevo restrita e salvá-la fora do chat e do Git.
4. Verificar o remetente, preparar a lista e a confirmação por e-mail com o script existente.
5. Autorizar o número WhatsApp Business e revisar modelos e custos na Brevo/Meta.
6. Testar com um contato controlado pela família, após autorização de envio real.
7. Conferir a prévia antes de liberar o painel e os cadastros em produção.

## Referências
- https://supabase.com/docs/guides/auth
- https://supabase.com/docs/guides/database/postgres/row-level-security
- Ver também ativar-novidades.md.

## Implementação local do painel
A prévia `/admin/` usa Supabase Auth com link por e-mail e PKCE. Não cria usuários pelo formulário. A sessão fica limitada ao armazenamento da aba, e a API verifica a identidade e a associação à tabela `admin_members` em cada operação administrativa.

O painel permite criar e editar notícias, agenda e novos registros de apresentações; salvar rascunhos; publicar; arquivar. A edição usa a versão `updated_at` para recusar sobrescrita de outra sessão. O acervo estático atual permanece intacto; o novo painel não substitui automaticamente os textos e registros anteriores. O upload de novos arquivos ainda não está implementado: o seletor oferece os arquivos já publicados. Campanhas e assinantes permanecem na Brevo.

### Conexão do Supabase
1. Criar ou selecionar o projeto da família, sem contratação paga automática.
2. Aplicar `migrations/001_admin.sql` uma única vez. A migração não foi executada em banco real nesta etapa.
3. Desabilitar criação pública de usuários no Auth. Configurar a URL do site e os redirecionamentos exatos `https://lucca-princeton.vercel.app/admin/` e `http://127.0.0.1:8766/admin/`. Configurar SMTP e proteção contra abuso conforme o provedor antes de liberar o login.
4. Criar/convidar pessoalmente o usuário `lucca.cardoso.arte@gmail.com`. Associar o UUID dessa conta à tabela `admin_members` pelo SQL Editor da conta proprietária. Não há endpoint público para adicionar administradores.
5. Configurar `SUPABASE_URL` e `SUPABASE_PUBLISHABLE_KEY` em `.env.local` e, só depois da revisão, no Vercel. Usar chave `sb_publishable_`; chaves secret/service_role são recusadas e nunca devem ser fornecidas ao navegador.
6. Testar com uma sessão anônima, uma conta sem papel e a conta administradora: rascunhos não podem ser lidos fora do admin, e contas sem papel não podem escrever nem se promover. Os testes automatizados atuais usam respostas simuladas; a verificação real das políticas permanece pendente do banco conectado.
7. Revisar a prévia antes de publicar.

### Informações confirmadas pela família
- Administrador: lucca.cardoso.arte@gmail.com.
- Remetente WhatsApp Business pretendido: +55 11 95292-8853. A propriedade e a elegibilidade precisam ser confirmadas no fluxo Meta/Brevo. Não migrar/desconectar o número sem confirmação explícita.
- A criação da chave Brevo ainda não foi confirmada. Não solicitar a chave pelo chat.
