(() => {
  'use strict';
  const form = document.getElementById('cadastro');
  if (!form) return;
  const status = document.getElementById('signupAvailability');
  const button = form.querySelector('button[type="submit"]');
  const emailChannel = document.getElementById('signupEmailConsent');
  const whatsappChannel = document.getElementById('signupWhatsappConsent');
  const phone = document.getElementById('signupPhone');
  let active = false, challengeId = null;
  const fields = Array.from(form.querySelectorAll('input:not([name="website"])'));
  const updatePhone = () => { phone.required = whatsappChannel.checked; phone.disabled = !active || !whatsappChannel.checked; };
  whatsappChannel.addEventListener('change', updatePhone);
  fetch('/api/subscribe', { cache: 'no-store' }).then(async response => {
    if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) throw new Error();
    const config = await response.json();
    if (!config.enabled) throw new Error();
    if (config.challengeSiteKey) {
      await new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
        script.onload = resolve; script.onerror = reject; document.head.append(script);
      });
      const challenge = document.createElement('div');
      button.before(challenge);
      challengeId = window.turnstile.render(challenge, { sitekey: config.challengeSiteKey, action: 'newsletter' });
    }
    active = true;
    fields.forEach(field => { field.disabled = false; });
    whatsappChannel.disabled = !config.whatsapp;
    button.disabled = false; button.textContent = 'Quero acompanhar Lucca';
    status.textContent = config.whatsapp ? 'Confirme o pedido no seu e-mail para concluir o cadastro nos canais escolhidos.' : 'O cadastro por e-mail estÃ¡ disponÃ­vel. O canal de WhatsApp serÃ¡ ativado em breve.';
    updatePhone();
  }).catch(() => { status.textContent = 'Estamos finalizando a ativaÃ§Ã£o do cadastro. Nenhum dado Ã© enviado enquanto esta mensagem estiver visÃ­vel.'; });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (!active || button.disabled || !form.reportValidity()) return;
    if (!emailChannel.checked && !whatsappChannel.checked) {
      status.textContent = 'Escolha pelo menos um canal: e-mail ou WhatsApp.'; emailChannel.focus(); return;
    }
    const challengeToken = challengeId === null ? '' : window.turnstile.getResponse(challengeId);
    if (challengeId !== null && !challengeToken) { status.textContent = 'Conclua a verificação de segurança antes de enviar.'; return; }
    button.disabled = true; button.textContent = 'Enviando pedidoâ€¦'; status.textContent = '';
    try {
      const response = await fetch('/api/subscribe', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({
        name: form.elements.name.value, email: form.elements.email.value, phone: phone.value,
        emailConsent: emailChannel.checked, whatsappConsent: whatsappChannel.checked, website: form.elements.website.value, challengeToken
      }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'NÃ£o foi possÃ­vel enviar o pedido.');
      status.textContent = result.message; form.reset(); updatePhone();
    } catch (error) { status.textContent = error.message || 'NÃ£o foi possÃ­vel enviar o pedido agora.'; }
    finally { if (challengeId !== null) window.turnstile.reset(challengeId); button.disabled = false; button.textContent = 'Quero acompanhar Lucca'; }
  });
})();
