const palco = document.querySelector(".palco-orbe");
const topo = document.querySelector(".topo");
const reduzido = window.matchMedia("(prefers-reduced-motion: reduce)");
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
  const repousoX = largura * (estreita ? .5 : .82);
  const repousoY = altura * (estreita ? .5 : .55);

  const x = misturar(heroiX, repousoX, suave * movimento);
  const y = misturar(heroiY, repousoY, suave * movimento);

  palco.style.setProperty("--orbe-x", `${(x - larguraOrbe / 2).toFixed(1)}px`);
  palco.style.setProperty("--orbe-y", `${(y - alturaOrbe / 2).toFixed(1)}px`);
  palco.style.setProperty("--orbe-op", misturar(estreita ? .9 : 1, estreita ? .12 : .2, suave).toFixed(3));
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
