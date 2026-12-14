document.addEventListener("DOMContentLoaded", function () {
  var texto = (new URLSearchParams(location.search).get("q") || "").trim().toLowerCase();
  if (!texto) return;
  var campo = document.querySelector(".buscador input");
  if (campo) campo.value = texto;
  var encontrados = 0;
  document.querySelectorAll(".producto").forEach(function (libro) {
    var datos = (libro.dataset.nombre + " " + (libro.dataset.autor || "")).toLowerCase();
    var coincide = datos.indexOf(texto) !== -1;
    libro.classList.toggle("oculto-busqueda", !coincide);
    if (coincide) encontrados++;
  });
  document.querySelectorAll(".genero").forEach(function (seccion) {
    var visibles = seccion.querySelectorAll(".producto:not(.oculto-busqueda)").length;
    seccion.classList.toggle("oculto-busqueda", visibles === 0);
  });
  var resultado = document.getElementById("resultado-busqueda");
  if (resultado) {
    resultado.textContent = encontrados
      ? 'Resultados para "' + texto + '": ' + encontrados + " libro(s)"
      : 'No encontramos libros para "' + texto + '".';
  }
});
