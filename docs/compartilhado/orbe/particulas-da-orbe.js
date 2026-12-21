const ORBITAS = [
  { anel: "anel-azul", rx: 232, ry: 58, cor: "#8cc4ff", quantidade: 8 },
  { anel: "anel-branco", rx: 192, ry: 92, cor: "#aab4cc", quantidade: 6 },
  { anel: "anel-vermelho", rx: 210, ry: 74, cor: "#ff526c", quantidade: 7 }
];

ORBITAS.forEach((orbita, i) => {
  const anel = document.getElementById(orbita.anel);
  if (!anel) return;
  let particulas = "";
  for (let k = 0; k < orbita.quantidade; k++) {
    const angulo = (k / orbita.quantidade) * 6.283 + i * .5;
    const cx = (Math.cos(angulo) * orbita.rx).toFixed(1);
    const cy = (Math.sin(angulo) * orbita.ry).toFixed(1);
    const raio = 1.4 + (k % 3) * .5;
    const atraso = ((k * 1.3 + i) % 4.5).toFixed(1);
    particulas += `<circle class="particula" cx="${cx}" cy="${cy}" r="${raio}" fill="${orbita.cor}" style="animation-delay:-${atraso}s"/>`;
  }
  anel.insertAdjacentHTML("beforeend", particulas);
});
