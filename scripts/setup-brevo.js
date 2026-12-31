'use strict';
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const envFile = path.join(root, '.env.local');
if (fs.existsSync(envFile)) process.loadEnvFile(envFile);
const key = process.env.BREVO_API_KEY;
const prepare = process.argv.includes('--prepare');
async function api(route, method = 'GET', body) {
  const response = await fetch('https://api.brevo.com/v3' + route, {
    method, headers: { 'api-key': key, 'Content-Type': 'application/json', accept: 'application/json' },
    ...(body ? { body: JSON.stringify(body) } : {}), signal: AbortSignal.timeout(15000)
  });
  if (!response.ok) throw new Error(`Brevo recusou ${method} ${route.split('?')[0]} (HTTP ${response.status}). Confira a conta e as permissões da chave.`);
  return response.status === 204 ? {} : response.json();
}
function writeSetting(name, value) {
  let text = fs.existsSync(envFile) ? fs.readFileSync(envFile, 'utf8') : '';
  const line = name + '=' + value;
  const matcher = new RegExp('^' + name + '=.*$', 'm');
  text = matcher.test(text) ? text.replace(matcher, () => line) : text.trimEnd() + '\n' + line + '\n';
  fs.writeFileSync(envFile, text, { mode: 0o600 });
  process.env[name] = String(value);
}
async function main() {
  if (!key) throw new Error('Crie a conta Brevo e coloque BREVO_API_KEY em .env.local. Não envie a chave pelo chat.');
  await api('/account');
  if (prepare) {
    const names = { LUCCA_NOME: 'text', LUCCA_EMAIL: 'boolean', LUCCA_WHATSAPP: 'boolean', LUCCA_CONSENT_AT: 'text', LUCCA_FONTE: 'text' };
    const { attributes = [] } = await api('/contacts/attributes');
    for (const [name, type] of Object.entries(names)) {
      const existing = attributes.find(a => a.name === name);
      if (existing && existing.type !== type) throw new Error('Tipo incompatível para o atributo ' + name);
      if (!existing) await api('/contacts/attributes/normal/' + name, 'POST', { type });
    }
    // Brevo supplies the WHATSAPP system attribute for WhatsApp campaigns/forms.
    if (!attributes.some(a => a.name === 'WHATSAPP')) console.log('WhatsApp: conecte a conta Business na Brevo antes de habilitar esse canal.');
    const { folders = [] } = await api('/contacts/folders?limit=50&offset=0');
    let folder = folders.find(f => f.name === 'Lucca em Movimento');
    if (!folder) folder = await api('/contacts/folders', 'POST', { name: 'Lucca em Movimento' });
    const { lists = [] } = await api('/contacts/folders/' + folder.id + '/lists?limit=50&offset=0');
    let list = lists.find(l => l.name === 'Novidades do Lucca' || l.name === 'Novidades de Lucca');
    if (!list) list = await api('/contacts/lists', 'POST', { name: 'Novidades do Lucca', folderId: folder.id });
    writeSetting('BREVO_LIST_ID', list.id);
    if (!process.env.BREVO_DOI_TEMPLATE_ID) {
      const senderEmail = process.env.BREVO_SENDER_EMAIL;
      if (!senderEmail || !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(senderEmail)) throw new Error('Defina BREVO_SENDER_EMAIL com um remetente verificado na Brevo. A lista já está preparada.');
      const { templates = [] } = await api('/smtp/templates?limit=100&offset=0');
      let template = templates.find(t => (t.name || t.templateName) === 'Lucca - confirmar cadastro');
      if (!template) template = await api('/smtp/templates', 'POST', {
        templateName: 'Lucca - confirmar cadastro', subject: 'Confirme seu cadastro para acompanhar Lucca',
        sender: { name: 'Lucca em Movimento', email: senderEmail }, replyTo: senderEmail, isActive: true, tag: 'optin',
        htmlContent: '<!doctype html><html lang="pt-BR"><body style="margin:0;background:#0c1622;color:#f4ecdf;font-family:Arial,sans-serif"><div style="max-width:560px;margin:40px auto;padding:32px"><h1 style="font-family:Georgia,serif">Lucca em Movimento</h1><p>Você solicitou receber notícias, novidades e informações sobre as apresentações do Lucca nos canais que escolheu.</p><p>Confirme que foi você:</p><p><a href="{{ params.DOIurl }}" style="display:inline-block;padding:16px 22px;background:#d8b77c;color:#081222;text-decoration:none">Confirmar meu cadastro</a></p><p>Se você não fez esse pedido, ignore esta mensagem. O cadastro não será confirmado.</p><p>Até o próximo palco,<br>Família do Lucca</p></div></body></html>'
      });
      process.env.BREVO_DOI_TEMPLATE_ID = String(template.id);
    }
  }
  const listId = Number(process.env.BREVO_LIST_ID);
  const templateId = Number(process.env.BREVO_DOI_TEMPLATE_ID);
  if (!Number.isSafeInteger(listId) || listId < 1 || !Number.isSafeInteger(templateId) || templateId < 1) throw new Error('A conta está acessível. Execute node scripts/setup-brevo.js --prepare para preparar lista e confirmação.');
  await api('/contacts/lists/' + listId);
  const template = await api('/smtp/templates/' + templateId);
  if (!template.isActive || !template.doiTemplate || template.tag !== 'optin' || !template.htmlContent?.includes('{{ params.DOIurl }}')) throw new Error('O template precisa estar ativo e ser reconhecido pela Brevo como Double Opt-In. Revise o template antes da ativação.');
  if (prepare) writeSetting('BREVO_DOI_TEMPLATE_ID', templateId);
  console.log('Conta, lista e template de confirmação verificados. IDs salvos em .env.local. Nenhuma mensagem foi enviada.');
  console.log('O WhatsApp só deve ser habilitado após a vinculação Business e a revisão dos modelos e créditos.');
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
