# Ativar novidades de Lucca — Brevo

## Situação
A integração está implementada e testada localmente com respostas simuladas. Nenhuma conta foi criada, nenhum contato real foi enviado, nenhum crédito foi comprado e o Vercel não foi alterado. O cadastro fica indisponível até a configuração real.

## 1. Conta e remetente
Crie a conta em https://www.brevo.com/ com um e-mail administrado pela família e conclua pessoalmente os termos e a verificação. Comece sem contratação de plano pago. Verifique um remetente de e-mail na conta; se tiver domínio próprio, siga a autenticação de domínio indicada pela Brevo.

## 2. Chave e preparação
Copie `.env.example` para `.env.local` apenas se o arquivo ainda não existir. Crie pessoalmente a chave API na Brevo e salve-a em `BREVO_API_KEY`, sem colocá-la no chat ou repositório. Preencha `BREVO_SENDER_EMAIL` com o remetente verificado. Mantenha `SITE_URL` como a URL pública final. A chave fica apenas no servidor.

Execute na raiz do projeto:
```
node scripts/setup-brevo.js --prepare
node scripts/setup-brevo.js --check
```
O primeiro comando prepara os atributos de consentimento, a pasta Lucca em Movimento, a lista Novidades de Lucca e um template de confirmação. Não envia mensagens. Antes de gravar o ID do template, verifica se a Brevo o reconhece como DOI e se está ativo. Se a Brevo não reconhecer o modelo, corrija-o no editor usando o elemento/link oficial de confirmação e repita a verificação. O script não valida a entrega de e-mail: essa etapa exige um teste real autorizado após a conta estar pronta.

## 3. WhatsApp
Na Brevo, vincule pessoalmente a conta WhatsApp Business pelo fluxo oficial da Meta e escolha um número elegível. Não migre nem desconecte um número já usado sem revisar as consequências no assistente oficial. O número remetente não é o número que o visitante informa no cadastro.

Após a conexão, confira se existe o atributo de sistema `WHATSAPP`. Prepare os modelos de mensagem para aprovação da Meta. Mensagens de campanha usam créditos; nenhuma compra ou contratação está autorizada por esta implementação. Só defina `BREVO_WHATSAPP_READY=true` depois de concluir a autorização do canal e revisar as condições e custos aplicáveis. Enquanto isso, a integração permite ativar apenas o e-mail, informando a indisponibilidade temporária do WhatsApp.

## 4. Prévia e publicação
```
npm run dev
npm test
```
A prévia roda em http://127.0.0.1:8766. O servidor local atende a API e os vídeos com suporte a Range. Não serve arquivos de configuração, testes, scripts administrativos ou bibliotecas privadas. Sem credenciais, GET /api/subscribe informa `enabled:false` e POST responde 503.

Depois da revisão da família, configure no Vercel as variáveis `SITE_URL`, `BREVO_API_KEY`, `BREVO_LIST_ID`, `BREVO_DOI_TEMPLATE_ID` e `BREVO_WHATSAPP_READY` pelo painel de variáveis, sem versionar segredos. Publicação continua dependendo da aprovação da prévia. Configure a proteção de abuso da plataforma para o endpoint público; o limite em memória implementado é apenas uma proteção por instância, não um limite distribuído.

## 5. Verificação antes de abrir inscrições
Com autorização da família, faça um único cadastro real com um e-mail e WhatsApp de teste que ela controle. Confira a entrega, o clique de confirmação e a entrada na lista. Confira `LUCCA_EMAIL`, `LUCCA_WHATSAPP`, `LUCCA_CONSENT_AT`, `LUCCA_FONTE` e `WHATSAPP`. Verifique a retirada de consentimento pelas opções das campanhas antes de enviar novidades.

O formulário exige e-mail para confirmação, mesmo quando o visitante escolhe somente WhatsApp. O telefone só é enviado quando esse canal é selecionado. Números brasileiros aceitam DDD; números internacionais exigem +código do país. Nenhum dado de contato é guardado em localStorage, URL ou arquivo do projeto. Falhas não geram confirmação fictícia.

## Enviar novidades
As campanhas são preparadas e enviadas pela conta Brevo da família. O site não publica notícias nem dispara campanhas automaticamente. Na lista Novidades de Lucca, use segmentos com `LUCCA_EMAIL=true` para e-mail e `LUCCA_WHATSAPP=true` para WhatsApp, respeitando também os bloqueios e descadastros da Brevo. Inclua as opções de cancelamento nas mensagens e teste os modelos antes do primeiro envio.

## Documentação oficial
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
