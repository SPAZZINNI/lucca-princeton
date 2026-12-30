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

## Configuração real — projeto criado
- Projeto `matbebiqcapwcrbrphfl`, organização Lucca Cardoso Arte, plano gratuito, região us-east-2.
- Migração 001 aplicada com sucesso pelo SQL Editor. Teste transacional com rollback: visitante viu 1 registro publicado e 0 rascunhos; os registros de teste não foram mantidos.
- Consultas REST com chave publicável: conteúdo publicado HTTP 200 com 0 registros; lista de administradores e gravação anônima recusadas (HTTP 401).
- Cadastro público de usuários e login anônimo desativados; confirmação de e-mail mantida.
- URL do site de autenticação: https://lucca-princeton.vercel.app. Retornos exatos autorizados: https://lucca-princeton.vercel.app/admin/ e http://127.0.0.1:8766/admin/.
- A família confirmou o envio de convite e a concessão administrativa no chat. Convite solicitado para lucca.cardoso.arte@gmail.com; conta criada com UUID cdb69fdf-764f-45cf-908c-20a3ef70c5a2 e associação a admin_members conferida no banco.
- A entrega do convite e a entrada real no painel ainda precisam ser verificadas. O painel segue apenas local e não foi publicado no Vercel.
- A conexão publicável foi salva em .env.local ignorado pelo Git. Nenhuma chave secret/service_role foi usada.

## Continuação da configuração real
- Teste transacional do papel authenticated com o UUID do administrador: inserção de rascunho permitida e leitura confirmada. Rollback executado.
- Teste transacional de papel authenticated sem associação administrativa: escrita recusada por RLS e nenhum rascunho visível. Rollback executado.
- A Brevo adicionou Lucca em Movimento <lucca.cardoso.arte@gmail.com> e enviou o código de verificação. Verificação ainda pendente do código da família.
- O botão de campanha WhatsApp desta conta exigiu upgrade. Na página de planos, a opção Professional que inclui WhatsApp foi exibida a partir de R$ 2.710/mês. Nenhuma assinatura ou crédito foi contratado. A família foi consultada sobre prosseguir com WhatsApp separado ou deixar pendente.
- `/__setup` existe apenas no servidor local, vinculado a 127.0.0.1. Permite à família salvar a chave Brevo em .env.local sem transmiti-la pelo chat. A página exige origem local e nonce, limita o corpo, não mostra a chave e não envia mensagens. Não é incluída na publicação.

## Estado ao encerrar esta etapa
- Remetente lucca.cardoso.arte@gmail.com confirmado como Verificado na interface Brevo.
- A família decidiu deixar o WhatsApp para depois. Não habilitar esse canal nem contratar plano/créditos.
- A chave Brevo Site Lucca - cadastro foi apenas preparada na interface, com acesso restrito: E-mails transacionais Todos, contato Todos, Conta Lidas; demais recursos Nenhum. A criação não foi executada pelo assistente; depende da família.
- A prévia do admin foi recarregada com a conexão real e mostrou o botão de solicitar link habilitado. O teste de entrada interativa ainda está pendente. Nenhum segundo e-mail de login foi enviado pelo assistente.
- A família autorizou a verificação do remetente e um único cadastro de teste por e-mail. O cadastro de teste ainda não foi enviado. Continua necessário configurar a confirmação DOI e Turnstile antes de abrir inscrições em produção.
- Nenhuma alteração desta etapa foi enviada ao Vercel. A última produção continua na revisão de segurança anterior.

## Correção do formulário local
O erro Pedido inválido foi reproduzido no navegador com uma chave fictícia e um arquivo de teste isolado. A política Referrer-Policy no-referrer fazia o navegador enviar Origin: null em navegação POST, recusada pelo controle de origem. A página local agora usa same-origin, mantendo a exigência de origem local exata e nonce. O teste de navegador posterior salvou apenas a chave fictícia no arquivo temporário e confirmou a origem local correta. Os 16 testes automatizados passaram. A chave real da família ainda não foi salva ou validada na Brevo.

## Retomada com domínio próprio — 30/12/2026
- Domínio principal do site: https://luccafcardoso.com. Gmail mantido como remetente e contato. WhatsApp adiado.
- Supabase Site URL atualizado para o novo domínio e retorno exato https://luccafcardoso.com/admin/ adicionado; nenhum novo administrador foi concedido.
- Chave Brevo real já salva e validada; lista e template existentes reutilizados.
- Nova tentativa única de teste autorizada no chat: HTTP 400 invalid_parameter, mensagem An active DOI template does not exist. Não houve aceite da API para envio.
- Corrigido template ID 1 com tag optin e link {{ params.DOIurl }}, conforme endpoint DOI da API, sem envio. GET posterior validou o modelo atualizado. O antigo placeholder era o de formulários nativos Brevo.
- Widget Turnstile preparado no painel Cloudflare, modo gerenciado, hostname luccafcardoso.com, pré-liberação desativada. Criação ainda depende da família, pois emite credencial secreta.
- Formulário local /__setup agora recebe as duas chaves Turnstile sem exibir nem sobrescrever a chave Brevo; nunca publicado.
- Produção ainda sem o admin/cadastro novo; falta concluir Turnstile, validar envio e login interativo e revisar a prévia antes de publicar.

## Validação do cadastro e produção preparada
- As duas chaves Turnstile foram salvas pela família no formulário local. Presença conferida sem exibir valores.
- Família autorizou um novo teste: DOI HTTP 201. Consulta posterior registrou delivered em 30/12/2026 às 18:30:15 -03:00. Confirmação do link pelo destinatário ainda pendente.
- Família autorizou transmissão das configurações à Vercel. Dez variáveis importadas e salvas como Secret, apenas Production; nenhum redeploy iniciado. Arquivo temporário de importação removido.
- Tentativa de login na prévia retornou falha; Supabase ainda sem SMTP personalizado. Preparado formulário SMTP com Gmail remetente, smtp-relay.brevo.com:587, usuário SMTP exibido pela Brevo. Não salvo; campo Password depende da nova chave SMTP criada pessoalmente pela família.
- Modal Brevo preparado para chave Standard Supabase - acesso admin Lucca, validade padrão de um ano (expira antes se 90 dias inativa). Criação e gravação no Supabase não executadas pelo assistente.
- Não confundir chave SMTP com API comum ou MCP. SMTP será usado apenas pelo Supabase para os links de autenticação.
- Publicação do admin e ativação pública aguardam teste de login, revisão final e validação Turnstile em produção.

## SMTP e teste de acesso administrativo
- Família criou a chave SMTP e salvou pessoalmente no Supabase; configuração SMTP ativa e senha armazenada confirmadas na interface.
- Primeiro teste falhou: log Auth 525 5.7.1 Unauthorized IP address. IP 3.146.231.249 identificado na Brevo no mesmo horário, ASN Amazon.
- Família confirmou explicitamente autorização desse IP. Endereço adicionado à lista autorizada; bloqueio SMTP para outros IPs continua ativo.
- Novo pedido de login aceito na prévia. Brevo registrou Your sign-in link como delivered às 18:40:17 -03:00 de 30/12/2026 para o administrador correto.
- Entrada interativa no painel ainda depende da família abrir o link na mesma aba que fez a solicitação, porque o fluxo PKCE guarda o verificador na sessionStorage. Não reenviar automaticamente.
- Nenhuma publicação feita nesta etapa.

## Painel autenticado e cadastro confirmado
- Família concluiu login na mesma aba da prévia; workspace administrativo e botão Sair visíveis.
- Pela interface real: criado rascunho técnico, editado título e arquivado com sucesso. Nenhum conteúdo de teste foi publicado; registro permanece arquivado para auditoria.
- Consulta anônima ao feed publicado retornou HTTP 200 e zero registros; teste privado não aparece.
- Contato de teste consultado na Brevo: HTTP 200, presente na lista Novidades de Lucca, emailBlacklisted false, após clique de confirmação registrado.
- Login, criação, edição, arquivamento e confirmação de cadastro verificados. Falta revisão/autorização final de publicação; checar Turnstile real e endpoints na produção após deploy.
- Limitação do painel nesta versão: permite novos registros de notícias, agenda e apresentações com mídia já publicada; não edita automaticamente o acervo estático anterior e não faz upload de arquivos.

## Publicação autorizada e validação real — 30/12/2026
- Família autorizou publicação e validação final. HEAD b8fcffe enviado para main; Vercel deployment piHCsfqZy5FFwgUoTDqsiGssSPXY pronto, produção ativa.
- HTTPS raiz/admin e endpoints 200. Subscribe enabled true, WhatsApp false, challengeSiteKey configurada. Arquivos .env.local e lib/newsletter.js recusados com 404. Consulta admin anônima 401.
- No formulário real do domínio: Turnstile gerou resposta, submissão por interface mostrou Pedido recebido; evento Brevo delivered às 18:50:02 -03:00. Nenhum token ou chave privada incluído no repositório.
- Um POST negativo sem token adicional foi bloqueado pela revisão automática por risco de duplicação; não executado. Consulta posterior de entrega foi somente GET. Testes unitários da verificação sem token já passaram antes da publicação.
- Família reportou bloqueio RAV Network Protection do domínio raiz no Chrome. Causa/classificação não confirmada; não desativar nem contornar proteção. Verificações funcionais e cabeçalhos não equivalem a diagnóstico completo de malware/reputação. Revisão do domínio deve ser solicitada ao fornecedor ReasonLabs.
