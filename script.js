const sky = document.getElementById("sky");
const cores = ["#ff7aa2", "#b48cf2", "#f2a65a", "#8fdcc4", "#ffd166", "#7ec8ff"];
const emojisCoracao = ["💖", "💜", "💗", "🩷", "💕", "🐾"];
const rand = (min, max) => Math.random() * (max - min) + min;
const pick = (lista) => lista[Math.floor(Math.random() * lista.length)];

/* Balão que sobe; clique para estourar */
function criarBalao() {
  const b = document.createElement("div");
  b.className = "balao";
  b.style.setProperty("--w", rand(46, 78) + "px");
  b.style.setProperty("--cor", pick(cores));
  b.style.setProperty("--dur", rand(9, 16) + "s");
  b.style.left = rand(2, 92) + "vw";
  b.addEventListener("click", (e) => estourar(e, b));
  b.addEventListener("animationend", () => b.remove());
  sky.appendChild(b);
}

/* Coração que sobe balançando */
function criarCoracao() {
  const c = document.createElement("span");
  c.className = "coracao";
  c.textContent = pick(emojisCoracao);
  c.style.setProperty("--s", rand(18, 38) + "px");
  c.style.setProperty("--dur", rand(7, 13) + "s");
  c.style.left = rand(2, 96) + "vw";
  c.addEventListener("animationend", (e) => {
    if (e.animationName === "subir") c.remove();
  });
  sky.appendChild(c);
}

/* Explosão de corações e patinhas ao estourar */
function estourar(evento, balao) {
  const x = evento.clientX;
  const y = evento.clientY;
  balao.remove();
  for (let i = 0; i < 8; i++) {
    const p = document.createElement("span");
    p.className = "estouro";
    p.textContent = pick(emojisCoracao);
    p.style.left = x + "px";
    p.style.top = y + "px";
    p.style.setProperty("--dx", rand(-90, 90) + "px");
    p.style.setProperty("--dy", rand(-90, 90) + "px");
    sky.appendChild(p);
    setTimeout(() => p.remove(), 900);
  }
}

/* Fluxo contínuo de decoração */
for (let i = 0; i < 6; i++) setTimeout(criarBalao, i * 500);
setInterval(criarBalao, 1800);
setInterval(criarCoracao, 1100);

/* Botão: chuva de festa */
document.getElementById("festa").addEventListener("click", () => {
  for (let i = 0; i < 14; i++) {
    setTimeout(criarBalao, i * 110);
    setTimeout(criarCoracao, i * 90);
  }
});

/* Explosão de confete (canvas) */
const coresConfete = ["#ff7aa2", "#b48cf2", "#f2a65a", "#8fdcc4", "#ffd166", "#7ec8ff", "#ff0000","#00c8ff","#f400c8"];

function confete() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const canvas = document.createElement("canvas");
  Object.assign(canvas.style, { position: "fixed", inset: "0", zIndex: 9, pointerEvents: "none" });
  const dpr = window.devicePixelRatio || 1;
  canvas.width = innerWidth * dpr;
  canvas.height = innerHeight * dpr;
  const ctx = canvas.getContext("2d");
  ctx.scale(dpr, dpr);
  document.body.appendChild(canvas);

  const pecas = [];
  // origem, ângulo central (graus) e quantidade de cada disparo
  function disparo(x, y, angulo, qtd) {
    for (let i = 0; i < qtd; i++) {
      const a = ((angulo + rand(-38, 38)) * Math.PI) / 180;
      const v = rand(9, 20);
      pecas.push({
        x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v,
        w: rand(6, 12), h: rand(4, 8), rot: rand(0, 6.28), vr: rand(-0.3, 0.3),
        cor: pick(coresConfete), redondo: Math.random() < 0.25
      });
    }
  }

  const caixa = cake.getBoundingClientRect();
  disparo(caixa.left + caixa.width / 2, caixa.top, -90, 140);   // do bolo, para cima
  setTimeout(() => {                                            // dos cantos, para dentro
    disparo(0, innerHeight, -55, 70);
    disparo(innerWidth, innerHeight, -125, 70);
  }, 250);

  function quadro() {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    for (let i = pecas.length - 1; i >= 0; i--) {
      const p = pecas[i];
      p.vx *= 0.985; p.vy = p.vy * 0.985 + 0.35; // atrito + gravidade
      p.x += p.vx; p.y += p.vy; p.rot += p.vr;
      if (p.y > innerHeight + 30) { pecas.splice(i, 1); continue; }
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.cor;
      if (p.redondo) { ctx.beginPath(); ctx.arc(0, 0, p.h / 1.6, 0, 6.28); ctx.fill(); }
      else ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    }
    if (pecas.length || performance.now() - inicio < 400) requestAnimationFrame(quadro);
    else canvas.remove();
  }
  const inicio = performance.now();
  requestAnimationFrame(quadro);
}

/* Bolo: soprar as velas */
const cake = document.getElementById("cake");
const msgBolo = document.getElementById("msgBolo");
const btnSoprar = document.getElementById("soprar");

btnSoprar.addEventListener("click", () => {
  const apagou = cake.classList.toggle("apagada");
  btnSoprar.textContent = apagou ? "Acender de novo" : "Soprar as velas";
  msgBolo.textContent = apagou
    ? "Pedido feito! Que ele se realize. 🌟"
    : "Feche os olhos, pense num desejo e clique.";
  if (apagou) {
    confete();
    for (let i = 0; i < 16; i++) setTimeout(criarCoracao, i * 70);
  }
});

/* Bichinhos: pulam e fazem seu som */
const somBicho = document.getElementById("somBicho");
document.querySelectorAll("#bichos button").forEach((btn) => {
  btn.addEventListener("click", () => {
    somBicho.textContent = btn.dataset.som;
    btn.classList.remove("pula");
    void btn.offsetWidth; // reinicia a animação
    btn.classList.add("pula");
  });
});

/* Janela com a foto do bichinho */
const foto = document.getElementById("foto");
const fotoImg = document.getElementById("fotoImg");
const fotoLegenda = document.getElementById("fotoLegenda");

function abrirFoto(btn) {
  fotoLegenda.textContent = btn.dataset.som;
  fotoImg.hidden = false;
  fotoImg.alt = "Foto de " + btn.textContent;
  // Se a imagem não for encontrada, mostra o emoji no lugar
  fotoImg.onerror = () => {
    fotoImg.hidden = true;
    fotoLegenda.textContent = btn.textContent + " " + btn.dataset.som;
  };
  fotoImg.src = btn.dataset.img;
  foto.hidden = false;
  foto.querySelector(".fechar").focus();
}

function fecharFoto() { foto.hidden = true; }

document.querySelectorAll("#bichos button").forEach((btn) => {
  btn.addEventListener("click", () => abrirFoto(btn));
});
foto.addEventListener("click", (e) => {
  if (e.target === foto || e.target.classList.contains("fechar")) fecharFoto();
});
document.addEventListener("keydown", (e) => { if (e.key === "Escape") fecharFoto(); });

/* Gatinho que sorteia um elogio (troque os textos à vontade) */
const elogios = [
  "Você tem o coração mais carinhoso, igual ao ronronar de um gatinho. 🐱",
  "Sua amizade é leal e alegre, daquelas que sempre recebem a gente na porta. 🐶",
  "Você deixa tudo mais leve e colorido só de chegar. 🦋",
  "Seu sorriso ilumina o dia de todo mundo. ☀️",
  "Você cuida das pessoas com um carinho que só você tem. 💜",
  "Com você até o dia ruim fica mais fácil. 🌈",
  "Você é daquelas pessoas raras que a gente tem sorte de conhecer. ✨",
  "Que seu novo ano seja tão fofo quanto você. 🐾"
];
const carinhas = ["😺", "😸", "😻", "😽", "🐱"];
const elogioBox = document.getElementById("elogio");
const gatoElogio = document.getElementById("gatoElogio");
const carinhaGato = document.getElementById("carinhaGato");
let fila = [];

gatoElogio.addEventListener("click", () => {
  if (fila.length === 0) {
    // embaralha todos antes de repetir algum
    fila = [...elogios].sort(() => Math.random() - 0.5);
  }
  elogioBox.textContent = fila.pop();
  carinhaGato.textContent = pick(carinhas);
  for (const el of [elogioBox, gatoElogio]) el.classList.remove("troca", "mexe");
  void elogioBox.offsetWidth; // reinicia as animações
  elogioBox.classList.add("troca");
  gatoElogio.classList.add("mexe");
  for (let i = 0; i < 6; i++) setTimeout(criarCoracao, i * 80);
});