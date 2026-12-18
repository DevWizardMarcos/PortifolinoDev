// =====================================================================
// ARQUIVO: assets/js/contact/config.js  (as "configurações" do contato)
//
// Aqui eu troco as coisas que mudam com mais frequência:
//  - o meu email e o meu LinkedIn (aparecem na seção Contato)
//  - os caminhos das imagens da cena (pergaminho, pena, tinteiro, coruja)
//
// Se eu renomear ou mover uma imagem de assets/img/formulario/, preciso
// atualizar o nome aqui também, senão a imagem some do site.
// =====================================================================
// (Original: artes existentes, nomes originais. Esta cena não usa API.)
const art = 'assets/img/formulario/';
export const contactConfig = {
  // Meu email público de contato. Se eu trocar, lembrar de trocar também
  // no form.js (CONTACT_EMAIL) e no index.html (procurar por "mailto:").
  email: 'mp718887@gmail.com',
  // Link do meu perfil no LinkedIn.
  linkedin: 'https://www.linkedin.com/in/marcos-simoes-ms/',
  // Caminhos das imagens da cena do pergaminho (cada estado da coruja,
  // da pena e do tinteiro tem a sua arte).
  assets: {
    scrollClosed: art + 'pergaminho.webp',
    scrollOpen: art + 'pergaminhoAberto.webp',
    feather: art + 'pena.webp',
    featherInked: art + 'penaTinta.webp',
    inkwell: { closed: art + 'tinteiro.webp', open: art + 'tinteiroAberto.webp' },
    owl: { idle: art + 'owl-idle.webp', watching: art + 'owl-watching.webp',
      sending: art + 'owl-sending.webp', success: art + 'owl-success.webp' },
  },
};

