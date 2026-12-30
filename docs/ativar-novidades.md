# Ativar novidades de Lucca â€” Brevo

## SituaÃ§Ã£o
A integraÃ§Ã£o estÃ¡ implementada e testada localmente com respostas simuladas. Nenhuma conta foi criada, nenhum contato real foi enviado, nenhum crÃ©dito foi comprado e o Vercel nÃ£o foi alterado. O cadastro fica indisponÃ­vel atÃ© a configuraÃ§Ã£o real.

## 1. Conta e remetente
Crie a conta em https://www.brevo.com/ com um e-mail administrado pela famÃ­lia e conclua pessoalmente os termos e a verificaÃ§Ã£o. Comece sem contrataÃ§Ã£o de plano pago. Verifique um remetente de e-mail na conta; se tiver domÃ­nio prÃ³prio, siga a autenticaÃ§Ã£o de domÃ­nio indicada pela Brevo.

## 2. Chave e preparaÃ§Ã£o
Copie `.env.example` para `.env.local` apenas se o arquivo ainda nÃ£o existir. Crie pessoalmente a chave API na Brevo e salve-a em `BREVO_API_KEY`, sem colocÃ¡-la no chat ou repositÃ³rio. Preencha `BREVO_SENDER_EMAIL` com o remetente verificado. Mantenha `SITE_URL` como a URL pÃºblica final. A chave fica apenas no servidor.

Execute na raiz do projeto:
```
node scripts/setup-brevo.js --prepare
node scripts/setup-brevo.js --check
```
O primeiro comando prepara os atributos de consentimento, a pasta Lucca em Movimento, a lista Novidades de Lucca e um template de confirmaÃ§Ã£o. NÃ£o envia mensagens. Antes de gravar o ID do template, verifica se a Brevo o reconhece como DOI e se estÃ¡ ativo. Se a Brevo nÃ£o reconhecer o modelo, corrija-o no editor usando o elemento/link oficial de confirmaÃ§Ã£o e repita a verificaÃ§Ã£o. O script nÃ£o valida a entrega de e-mail: essa etapa exige um teste real autorizado apÃ³s a conta estar pronta.

## 3. WhatsApp
Na Brevo, vincule pessoalmente a conta WhatsApp Business pelo fluxo oficial da Meta e escolha um nÃºmero elegÃ­vel. NÃ£o migre nem desconecte um nÃºmero jÃ¡ usado sem revisar as consequÃªncias no assistente oficial. O nÃºmero remetente nÃ£o Ã© o nÃºmero que o visitante informa no cadastro.

ApÃ³s a conexÃ£o, confira se existe o atributo de sistema `WHATSAPP`. Prepare os modelos de mensagem para aprovaÃ§Ã£o da Meta. Mensagens de campanha usam crÃ©ditos; nenhuma compra ou contrataÃ§Ã£o estÃ¡ autorizada por esta implementaÃ§Ã£o. SÃ³ defina `BREVO_WHATSAPP_READY=true` depois de concluir a autorizaÃ§Ã£o do canal e revisar as condiÃ§Ãµes e custos aplicÃ¡veis. Enquanto isso, a integraÃ§Ã£o permite ativar apenas o e-mail, informando a indisponibilidade temporÃ¡ria do WhatsApp.

## 4. PrÃ©via e publicaÃ§Ã£o
```
npm run dev
npm test
```
A prÃ©via roda em http://127.0.0.1:8766. O servidor local atende a API e os vÃ­deos com suporte a Range. NÃ£o serve arquivos de configuraÃ§Ã£o, testes, scripts administrativos ou bibliotecas privadas. Sem credenciais, GET /api/subscribe informa `enabled:false` e POST responde 503.

Depois da revisÃ£o da famÃ­lia, configure no Vercel as variÃ¡veis `SITE_URL`, `BREVO_API_KEY`, `BREVO_LIST_ID`, `BREVO_DOI_TEMPLATE_ID` e `BREVO_WHATSAPP_READY` pelo painel de variÃ¡veis, sem versionar segredos. PublicaÃ§Ã£o continua dependendo da aprovaÃ§Ã£o da prÃ©via. Configure a proteÃ§Ã£o de abuso da plataforma para o endpoint pÃºblico; o limite em memÃ³ria implementado Ã© apenas uma proteÃ§Ã£o por instÃ¢ncia, nÃ£o um limite distribuÃ­do.

## 5. VerificaÃ§Ã£o antes de abrir inscriÃ§Ãµes
Com autorizaÃ§Ã£o da famÃ­lia, faÃ§a um Ãºnico cadastro real com um e-mail e WhatsApp de teste que ela controle. Confira a entrega, o clique de confirmaÃ§Ã£o e a entrada na lista. Confira `LUCCA_EMAIL`, `LUCCA_WHATSAPP`, `LUCCA_CONSENT_AT`, `LUCCA_FONTE` e `WHATSAPP`. Verifique a retirada de consentimento pelas opÃ§Ãµes das campanhas antes de enviar novidades.

O formulÃ¡rio exige e-mail para confirmaÃ§Ã£o, mesmo quando o visitante escolhe somente WhatsApp. O telefone sÃ³ Ã© enviado quando esse canal Ã© selecionado. NÃºmeros brasileiros aceitam DDD; nÃºmeros internacionais exigem +cÃ³digo do paÃ­s. Nenhum dado de contato Ã© guardado em localStorage, URL ou arquivo do projeto. Falhas nÃ£o geram confirmaÃ§Ã£o fictÃ­cia.

## Enviar novidades
As campanhas sÃ£o preparadas e enviadas pela conta Brevo da famÃ­lia. O site nÃ£o publica notÃ­cias nem dispara campanhas automaticamente. Na lista Novidades de Lucca, use segmentos com `LUCCA_EMAIL=true` para e-mail e `LUCCA_WHATSAPP=true` para WhatsApp, respeitando tambÃ©m os bloqueios e descadastros da Brevo. Inclua as opÃ§Ãµes de cancelamento nas mensagens e teste os modelos antes do primeiro envio.

## DocumentaÃ§Ã£o oficial
- https://developers.brevo.com/reference/create-doi-contact
- https://developers.brevo.com/reference/get-smtp-template
- https://developers.brevo.com/reference/create-smtp-template
- https://help.brevo.com/hc/en-us/articles/5738497866514-Collect-your-contacts-consent-for-WhatsApp-messages
- https://help.brevo.com/hc/en-us/articles/4417084910866-Part-1-Link-your-WhatsApp-Business-account-to-Brevo
- https://help.brevo.com/hc/en-us/articles/208589409-About-Brevo-s-pricing-plans

## Reforços de segurança
A publicação usa `scripts/build-public.js` e o diretório `public/`, com lista explícita de arquivos públicos. Bibliotecas, scripts e configurações não são servidos como arquivos estáticos. O Vercel continua gerando a função de `/api/subscribe` a partir da pasta `api/`.

Cabeçalhos globais definidos em `vercel.json`: CSP, bloqueio de frames, nosniff, política de referência e restrições de permissões. Scripts, estilos e mídias do portfólio são locais; a única origem externa permitida para a verificação antirrobôs é `https://challenges.cloudflare.com`.

Antes de abrir o cadastro em produção, crie um widget Cloudflare Turnstile para o domínio do site e configure `TURNSTILE_SITE_KEY` e `TURNSTILE_SECRET_KEY`. A chave secreta fica apenas no servidor. Sem essas duas variáveis, a API permanece desativada em produção, mesmo com a Brevo configurada. A validação verifica sucesso, domínio e ação `newsletter` antes de chamar a Brevo. A integração Turnstile foi testada com respostas simuladas, não com chaves reais.

O limite de cinco pedidos por dez minutos continua sendo local a cada instância. Configure a proteção de tráfego no firewall do Vercel antes da abertura pública do cadastro; não foi contratado limite pago nem configurada regra distribuída nesta revisão. O admin continua fora do escopo desta etapa.
