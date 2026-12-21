const palco = document.querySelector(".palco-orbe");
const topo = document.querySelector(".topo");
const contato = document.getElementById("contato");
const reduzido = window.matchMedia("(prefers-reduced-motion: reduce)");
const aneis = [
  { no: document.getElementById("anel-azul"), base: -6, balanco: 9, ritmo: 900, fase: 0 },
  { no: document.getElementById("anel-branco"), base: -59, balanco: 8, ritmo: 1200, fase: 2 },
  { no: document.getElementById("anel-vermelho"), base: 47, balanco: 10, ritmo: 1050, fase: 4 }
];
let agendado = false;

const entre = (valor, minimo, maximo) => Math.min(maximo, Math.max(minimo, valor));
const misturar = (a, b, t) => a + (b - a) * t;
const suavizar = (t) => t * t * (3 - 2 * t);

function atualizar() {
  agendado = false;
  const largura = window.innerWidth;
  const altura = window.innerHeight;
  const rolagem = window.scrollY;
  const larguraOrbe = palco.offsetWidth;
  const alturaOrbe = palco.offsetHeight;
  const estreita = largura <= 1100;
  const movimento = reduzido.matches ? 0 : 1;

  const progresso = entre(rolagem / (altura * .85), 0, 1);
  const suave = progresso * progresso * (3 - 2 * progresso);

  const heroiX = estreita ? largura / 2 : largura * .73;
  const heroiY = estreita ? (topo ? topo.getBoundingClientRect().bottom : 72) + 14 + alturaOrbe / 2 : (altura + 64) / 2;
  const passeioX = largura * (.5 + (estreita ? .2 : .26) * Math.sin(rolagem / 1100));
  const passeioY = altura * (.52 + .05 * Math.cos(rolagem / 800));

  const aoFinal = estreita || !contato ? 0 : suavizar(entre((altura * .85 - contato.getBoundingClientRect().top) / (altura * .45), 0, 1));
  const lugarVazioX = largura * .78;
  const lugarVazioY = entre(contato ? contato.getBoundingClientRect().top + 85 : altura / 2, altura * .25, altura * .7);

  const x = misturar(misturar(heroiX, passeioX, suave * movimento), lugarVazioX, aoFinal);
  const y = misturar(misturar(heroiY, passeioY, suave * movimento), lugarVazioY, aoFinal);

  palco.style.setProperty("--orbe-x", `${(x - larguraOrbe / 2).toFixed(1)}px`);
  palco.style.setProperty("--orbe-y", `${(y - alturaOrbe / 2).toFixed(1)}px`);
  palco.style.setProperty("--orbe-esc", misturar(misturar(1, .85, suave), .55, aoFinal).toFixed(3));
  palco.style.setProperty("--orbe-op", misturar(misturar(estreita ? .9 : 1, .15, suave), .85, aoFinal).toFixed(3));

  aneis.forEach((anel) => {
    if (!anel.no) return;
    const onda = Math.sin(rolagem / anel.ritmo + anel.fase) * movimento;
    anel.no.setAttribute("transform", `rotate(${(anel.base + anel.balanco * onda).toFixed(2)}) scale(1 ${(1 + .16 * onda).toFixed(3)})`);
  });
}

function agendar() {
  if (agendado) return;
  agendado = true;
  window.requestAnimationFrame(atualizar);
}

window.addEventListener("scroll", agendar, { passive: true });
window.addEventListener("resize", agendar);
reduzido.addEventListener("change", agendar);
atualizar();
