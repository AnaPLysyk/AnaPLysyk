import { $ } from "../compartilhado/dom.js";

// Partículas nas órbitas do mascote: posições fixas sobre as três elipses do SVG do herói.
export function montarParticulasDaOrbe() {
  var alvo = $("#particulas-orbe");
  if (!alvo) return;
  var orbitas = [[232, 58, -6, "#8cc4ff", 8], [192, 92, -59, "#aab4cc", 6], [210, 74, 47, "#ff526c", 7]];
  var html = "";
  orbitas.forEach(function (o, i) {
    var rot = o[2] * Math.PI / 180;
    for (var k = 0; k < o[4]; k++) {
      var ang = (k / o[4]) * 6.283 + i * .5;
      var x = Math.cos(ang) * o[0], y = Math.sin(ang) * o[1];
      var px = x * Math.cos(rot) - y * Math.sin(rot), py = x * Math.sin(rot) + y * Math.cos(rot);
      html += "<circle class=\"particula\" cx=\"" + px.toFixed(1) + "\" cy=\"" + py.toFixed(1) + "\" r=\"" + (1.4 + (k % 3) * .5) + "\" fill=\"" + o[3] + "\" style=\"animation-delay:-" + ((k * 1.3 + i) % 4.5).toFixed(1) + "s\"/>";
    }
  });
  alvo.innerHTML = html;
}
