/**
 * Analítica del sitio de AgriMind: Vercel Web Analytics (sin cookies, siempre activo,
 * cargado aparte por su propio script) + Google Analytics 4 y Microsoft Clarity (con
 * cookies: solo se cargan si el visitante pulsa "Aceptar" en el aviso). Rechazar no
 * carga nada y el sitio funciona igual. La elección se guarda en el navegador
 * (localStorage), no en una cookie.
 *
 * Un solo archivo compartido por todas las páginas del sitio (index, aviso-legal,
 * privacidad, cookies) para que el ID de cada herramienta y la lógica de consentimiento
 * vivan en un solo lugar.
 */
(function () {
  "use strict";

  var GA_ID = "G-MLBYJ6ELCM";
  var CLARITY_ID = "zpc77pd0u7";
  var CONSENT_KEY = "agrimind-analitica-consent";

  function leerConsentimiento() {
    try {
      var valor = localStorage.getItem(CONSENT_KEY);
      return valor === "aceptado" || valor === "rechazado" ? valor : "pendiente";
    } catch (e) {
      return "pendiente";
    }
  }

  function cargarGA4() {
    var script = document.createElement("script");
    script.async = true;
    script.src = "https://www.googletagmanager.com/gtag/js?id=" + GA_ID;
    document.head.appendChild(script);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () {
      window.dataLayer.push(arguments);
    };
    window.gtag("js", new Date());
    window.gtag("config", GA_ID);
  }

  function cargarClarity() {
    (function (c, l, a, r, i, t, y) {
      c[a] =
        c[a] ||
        function () {
          (c[a].q = c[a].q || []).push(arguments);
        };
      t = l.createElement(r);
      t.async = 1;
      t.src = "https://www.clarity.ms/tag/" + i;
      y = l.getElementsByTagName(r)[0];
      y.parentNode.insertBefore(t, y);
    })(window, document, "clarity", "script", CLARITY_ID);
  }

  function activarHerramientasConCookies() {
    cargarGA4();
    cargarClarity();
  }

  function ocultarAviso() {
    var aviso = document.getElementById("aviso-cookies");
    if (aviso) aviso.remove();
  }

  function guardarConsentimiento(valor) {
    try {
      localStorage.setItem(CONSENT_KEY, valor);
    } catch (e) {
      // Sin almacenamiento (modo privado): la elección vale solo mientras esta pestaña siga abierta.
    }
    ocultarAviso();
    if (valor === "aceptado") activarHerramientasConCookies();
  }

  function mostrarAviso() {
    if (document.getElementById("aviso-cookies")) return;
    var aviso = document.createElement("div");
    aviso.id = "aviso-cookies";
    aviso.className = "aviso-cookies";
    aviso.setAttribute("role", "dialog");
    aviso.setAttribute("aria-modal", "false");
    aviso.setAttribute("aria-label", "Preferencias de cookies");
    aviso.innerHTML =
      '<p>Usamos cookies de analítica (Google Analytics y Microsoft Clarity) para saber cuántas personas visitan el sitio y qué secciones revisan, y así mejorarlo. No registramos tu nombre ni tus datos de contacto. Puedes aceptarlas o rechazarlas: el sitio funciona igual. Más información en la <a href="/cookies">Política de cookies</a> y la <a href="/privacidad">Política de privacidad</a>.</p>' +
      '<div class="aviso-cookies-botones">' +
      '<button type="button" class="aviso-cookies-boton" data-accion="rechazar">Rechazar</button>' +
      '<button type="button" class="aviso-cookies-boton aviso-cookies-boton-primario" data-accion="aceptar">Aceptar</button>' +
      "</div>";
    document.body.appendChild(aviso);
    aviso.querySelector('[data-accion="rechazar"]').addEventListener("click", function () {
      guardarConsentimiento("rechazado");
    });
    aviso.querySelector('[data-accion="aceptar"]').addEventListener("click", function () {
      guardarConsentimiento("aceptado");
    });
  }

  /** Reabre el aviso para cambiar la elección ("Preferencias de cookies" del pie y de la política de cookies). */
  window.abrirPreferenciasCookies = function () {
    if (leerConsentimiento() === "aceptado") {
      // GA4 y Clarity ya quedaron cargados en esta página: recargar es la forma segura
      // de que dejen de recibir datos apenas se rechacen.
      try {
        localStorage.removeItem(CONSENT_KEY);
      } catch (e) {}
      window.location.reload();
      return;
    }
    try {
      localStorage.removeItem(CONSENT_KEY);
    } catch (e) {}
    mostrarAviso();
  };

  function iniciar() {
    var estado = leerConsentimiento();
    if (estado === "aceptado") activarHerramientasConCookies();
    else if (estado === "pendiente") mostrarAviso();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", iniciar);
  } else {
    iniciar();
  }
})();
