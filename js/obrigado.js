(function () {
  let L = null; try { L = JSON.parse(sessionStorage.getItem("bc_lead") || "null"); } catch (e) { }
  if (!L) return;
  if (L.nome) document.getElementById("nome").textContent = ", " + L.nome.split(" ")[0];
  if (!L.q) return;
  try { if (sessionStorage.getItem("bc_qual") !== "1") return; } catch (e) { return; }
  const C = window.BC_CONFIG;
  const txt = `Olá, Eng. Bruce! Sou ${L.nome}. Acabei de enviar o meu croqui pelo site e quero fechar: ${L.sol}.\nCidade: ${L.cidade} · Terreno: ${L.terreno} · Início: ${L.inicio}`;
  document.getElementById("wa").href = "https://wa.me/" + C.whatsapp + "?text=" + encodeURIComponent(txt);
  document.getElementById("encaminhar").hidden = false;
})();
