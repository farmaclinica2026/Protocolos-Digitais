// app.js — registra o Service Worker e protege a navegação clínica durante atualizações automáticas.
(() => {
  "use strict";

  const aviso = document.getElementById("aviso-atualizacao");
  const atualizarAgora = document.getElementById("atualizar-agora");
  const atualizarDepois = document.getElementById("atualizar-depois");

  function podeRecarregarSemInterromper() {
    if (typeof window.pwaPodeRecarregar === "function") {
      return window.pwaPodeRecarregar() === true;
    }

    const camposPreenchidos = [...document.querySelectorAll("input, select, textarea")].some((el) => {
      if (el.type === "checkbox" || el.type === "radio") return el.checked;
      return Boolean(el.value && el.value.trim() !== "");
    });
    const bloqueioManual = document.querySelector('[data-pwa-ocupado="true"]');
    return !camposPreenchidos && !bloqueioManual;
  }

  if (!("serviceWorker" in navigator)) {
    return;
  }

  // Evita um reload desnecessário na PRIMEIRA instalação.
  const jaEraControlado = Boolean(navigator.serviceWorker.controller);
  let recarregando = false;

  function recarregarPagina() {
    if (recarregando) return;
    recarregando = true;
    window.location.reload();
  }

  function mostrarAtualizacaoDisponivel() {
    if (aviso) aviso.hidden = false;
  }

  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (!jaEraControlado || recarregando) return;

    if (podeRecarregarSemInterromper()) {
      recarregarPagina();
    } else {
      mostrarAtualizacaoDisponivel();
    }
  });

  atualizarAgora?.addEventListener("click", recarregarPagina);
  atualizarDepois?.addEventListener("click", () => {
    if (aviso) aviso.hidden = true;
  });

  window.addEventListener("load", async () => {
    try {
      const registro = await navigator.serviceWorker.register("/sw.js", {
        updateViaCache: "none"
      });

      // Remove registros legados de Service Workers anteriores ao /sw.js
      try {
        const registros = await navigator.serviceWorker.getRegistrations();
        for (const reg of registros) {
          if (reg !== registro) {
            await reg.unregister();
          }
        }
      } catch {
        // Ignora falhas ao limpar registro legado
      }

      let ultimaChecagem = 0;

      async function verificarAtualizacao(forcar = false) {
        if (navigator.onLine === false) return;
        const agora = Date.now();
        if (!forcar && agora - ultimaChecagem < 30000) return;
        ultimaChecagem = agora;

        try {
          if (registro.waiting) {
            registro.waiting.postMessage({ type: "SKIP_WAITING" });
            return;
          }
          await registro.update();
          if (registro.waiting) {
            registro.waiting.postMessage({ type: "SKIP_WAITING" });
          }
        } catch {
          // Falha de rede não deve interromper o uso offline.
        }
      }

      // Verifica atualização ao abrir o app (load), ao retomar do segundo plano (iOS/Android) ou restaurar cache do navegador.
      await verificarAtualizacao(true);

      document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "visible") {
          verificarAtualizacao();
        }
      });

      window.addEventListener("pageshow", (event) => {
        if (event.persisted) {
          verificarAtualizacao();
        }
      });
    } catch (erro) {
      console.error("Erro ao registrar o Service Worker:", erro);
    }
  });
})();
