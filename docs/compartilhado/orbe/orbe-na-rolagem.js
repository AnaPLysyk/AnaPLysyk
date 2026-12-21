const palco = document.querySelector(".palco-orbe");
const topo = document.querySelector(".topo");
const mascote = document.getElementById("mascote-orbe");
const reduzido = window.matchMedia("(prefers-reduced-motion: reduce)");
const aneis = [
  { no: document.getElementById("anel-azul"), base: -6, velocidade: .09 },
  { no: document.getElementById("anel-branco"), base: -59, velocidade: -.06 },
  { no: document.getElementById("anel-vermelho"), base: 47, velocidade: .07 }
];
let agendado = false;

const entre = (valor, minimo, maximo) => Math.min(maximo, Math.max(minimo, valor));
const misturar = (a, b, t) => a + (b - a) * t;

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

  const x = misturar(heroiX, passeioX, suave * movimento);
  const y = misturar(heroiY, passeioY, suave * movimento);

  palco.style.setProperty("--orbe-x", `${(x - larguraOrbe / 2).toFixed(1)}px`);
  palco.style.setProperty("--orbe-y", `${(y - alturaOrbe / 2).toFixed(1)}px`);
  palco.style.setProperty("--orbe-esc", misturar(1, .85, suave).toFixed(3));
  palco.style.setProperty("--orbe-op", misturar(estreita ? .9 : 1, .15, suave).toFixed(3));

  aneis.forEach((anel) => {
    if (anel.no) anel.no.setAttribute("transform", `rotate(${(anel.base + rolagem * anel.velocidade * movimento).toFixed(2)})`);
  });
  if (mascote) mascote.setAttribute("transform", `rotate(${(Math.sin(rolagem / 500) * 7 * movimento).toFixed(2)} 300 235)`);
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
