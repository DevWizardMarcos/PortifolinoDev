// =====================================================================
// ARQUIVO: assets/js/contact/form.js  (o formulário de contato)
//
// O que faz, em resumo:
//  1. Confere se o visitante preencheu nome, email e mensagem direito.
//  2. Manda a mensagem para o meu email usando o serviço FormSubmit.
//  3. Se o envio falhar, abre o programa de email do visitante com a
//     mensagem já escrita (plano B).
//  4. Mexe na animação da coruja/pena conforme o que está acontecendo.
//
// Pra eu lembrar: este arquivo NÃO usa o backend/app.py. Ele fala
// direto com o FormSubmit.
// =====================================================================

// O email que recebe as mensagens do site. Se eu trocar, o FormSubmit
// manda um email de ativação para o novo endereço e eu preciso confirmar.
const CONTACT_EMAIL = "mp718887@gmail.com";

// Serviço estático (sem backend próprio): FormSubmit entrega a mensagem no email.
// Na primeira vez, o FormSubmit envia um email de ativação para CONTACT_EMAIL.
// Envia a mensagem pela internet. Se demorar mais de 20 segundos, desiste
// (o número 20000 abaixo são milissegundos).
export async function submitContact(payload) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);
  const response = await fetch(`https://formsubmit.co/ajax/${CONTACT_EMAIL}`, {
    method: "POST",
    signal: controller.signal,
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      ...payload,
      _subject: "Novo contato pelo portfólio",
      _template: "table",
      _captcha: "false",
    }),
  });

  clearTimeout(timeout);
  const result = await response.json().catch(() => null);
  if (!response.ok || result?.success === "false" || result?.success === false) {
    throw new Error(result?.message || `Falha no envio (HTTP ${response.status}). Tente novamente.`);
  }

  return result;
}

// Último recurso: abre o cliente de email do visitante com a mensagem preenchida.
function openMailto(payload) {
  const body = `${payload.message}

— ${payload.name} (${payload.email})`;
  window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("Contato pelo portfólio")}&body=${encodeURIComponent(body)}`;
}

// Liga o formulário na tela: validações, animações e o botão de enviar.
// "section" é a área de contato do site e "scene" controla a coruja e a pena.
export function setupContactForm(section, scene) {
  const form = section.querySelector("form");
  const button = form.querySelector('button[type="submit"]');
  const buttonLabel = button.querySelector("[data-submit-label]");
  const close = section.querySelector(".contact-close");
  const feedback = section.querySelector(".contact-feedback");
  const fields = [...form.querySelectorAll("[data-contact-field]")];
  let status = "idle",
    typingTimer,
    resetTimer;
  const setStatus = (value) => {
    status = value;
    scene.state(value);
  };
  // Confere um campo e mostra a mensagem de erro embaixo dele, se tiver.
  // Mudar as regras (tamanho mínimo etc.) é aqui.
  function validate(field) {
    const value = field.value.trim();
    let error = "";
    if (field.name === "name" && value.length < 2)
      error = "Digite seu nome (pelo menos 2 caracteres).";
    if (field.name === "email" && (!value || field.validity.typeMismatch))
      error = "Informe um email válido.";
    if (field.name === "message" && value.length < 10)
      error = "Escreva uma mensagem com pelo menos 10 caracteres.";
    if (field.maxLength > 0 && value.length > field.maxLength)
      error = `Use até ${field.maxLength} caracteres.`;
    field.setAttribute("aria-invalid", String(Boolean(error)));
    section.querySelector(`#${field.id}-error`).textContent = error;
    return !error;
  }
  fields.forEach((field) => {
    field.addEventListener("focus", () => {
      if (status !== "submitting") {
        clearTimeout(resetTimer);
        setStatus("idle");
      }
      scene.focus(field.name);
      if (status === "idle" || status === "typing") scene.state(status);
    });
    field.addEventListener("blur", () => {
      validate(field);
      scene.focus(null);
      if (status === "idle") scene.state(status);
    });
    field.addEventListener("input", () => {
      clearTimeout(resetTimer);
      clearTimeout(typingTimer);
      feedback.textContent = "";
      if (field.getAttribute("aria-invalid") === "true") validate(field);
      setStatus("typing");
      typingTimer = setTimeout(() => setStatus("idle"), 650);
    });
  });
  form.noValidate = true;
  button.disabled = false;
  // Roda quando o visitante clica em "Selar e enviar".
  // Ordem: valida tudo -> trava o formulário -> envia -> mostra sucesso
  // ou erro -> destrava o formulário.
  async function handleSubmit(event) {
    event.preventDefault();
    if (status === "submitting") return;
    clearTimeout(typingTimer);
    clearTimeout(resetTimer);
    const valid = fields.map(validate).every(Boolean);
    if (!valid) {
      setStatus("error");
      fields
        .find((field) => field.getAttribute("aria-invalid") === "true")
        .focus();
      return;
    }
    const payload = Object.fromEntries(new FormData(form));
    Object.keys(payload).forEach((key) => (payload[key] = payload[key].trim()));
    setStatus("submitting");
    scene.focus(null);
    close.disabled = true;
    form.setAttribute("aria-busy", "true");
    fields.forEach((field) => (field.readOnly = true));
    button.disabled = true;
    buttonLabel.textContent = "Selando o pergaminho...";
    feedback.textContent = "Preparando a carta…";
    try {
      await submitContact(payload);
      scene.focus(null);
      setStatus("success");
      feedback.replaceChildren();
      const main = document.createElement("strong");
      main.textContent = "Mensagem preparada com sucesso.";
      const detail = document.createElement("small");
      detail.textContent = "A coruja está pronta para levá-la.";
      feedback.append(main, detail);
      resetTimer = setTimeout(() => {
        setStatus("idle");
        feedback.textContent = "";
      }, 7000);
    } catch (error) {
      setStatus("error");
      // Deu erro no envio: usa o plano B e abre o email do visitante.
      feedback.textContent = "Não foi possível enviar agora. Abrindo seu email para enviar a carta…";
      openMailto(payload);
    } finally {
      fields.forEach((field) => (field.readOnly = false));
      form.setAttribute("aria-busy", "false");
      button.disabled = false;
      close.disabled = false;
      buttonLabel.textContent = "Selar e enviar";
    }
  }
  form.addEventListener("submit", handleSubmit);
  section.querySelector(".contact-open").addEventListener("click", () => {
    clearTimeout(typingTimer);
    clearTimeout(resetTimer);
    status = "idle";
    feedback.textContent = "";
  });
}
