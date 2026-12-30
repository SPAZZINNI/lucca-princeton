(() => {
  'use strict';
  const form = document.getElementById('cadastro');
  if (!form) return;
  const status = document.getElementById('signupAvailability');
  const button = form.querySelector('button[type="submit"]');
  const emailChannel = document.getElementById('signupEmailConsent');
  const whatsappChannel = document.getElementById('signupWhatsappConsent');
  const phone = document.getElementById('signupPhone');
  let active = false;
  const fields = Array.from(form.querySelectorAll('input:not([name="website"])'));
  const updatePhone = () => { phone.required = whatsappChannel.checked; phone.disabled = !active || !whatsappChannel.checked; };
  whatsappChannel.addEventListener('change', updatePhone);
  fetch('/api/subscribe', { cache: 'no-store' }).then(async response => {
    if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) throw new Error();
    const config = await response.json();
    if (!config.enabled) throw new Error();
    active = true;
    fields.forEach(field => { field.disabled = false; });
    whatsappChannel.disabled = !config.whatsapp;
    button.disabled = false; button.textContent = 'Quero acompanhar Lucca';
    status.textContent = config.whatsapp ? 'Confirme o pedido no seu e-mail para concluir o cadastro nos canais escolhidos.' : 'O cadastro por e-mail está disponível. O canal de WhatsApp será ativado em breve.';
    updatePhone();
  }).catch(() => { status.textContent = 'Estamos finalizando a ativação do cadastro. Nenhum dado é enviado enquanto esta mensagem estiver visível.'; });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (!active || button.disabled || !form.reportValidity()) return;
    if (!emailChannel.checked && !whatsappChannel.checked) {
      status.textContent = 'Escolha pelo menos um canal: e-mail ou WhatsApp.'; emailChannel.focus(); return;
    }
    button.disabled = true; button.textContent = 'Enviando pedido…'; status.textContent = '';
    try {
      const response = await fetch('/api/subscribe', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({
        name: form.elements.name.value, email: form.elements.email.value, phone: phone.value,
        emailConsent: emailChannel.checked, whatsappConsent: whatsappChannel.checked, website: form.elements.website.value
      }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Não foi possível enviar o pedido.');
      status.textContent = result.message; form.reset(); updatePhone();
    } catch (error) { status.textContent = error.message || 'Não foi possível enviar o pedido agora.'; }
    finally { button.disabled = false; button.textContent = 'Quero acompanhar Lucca'; }
  });
})();
