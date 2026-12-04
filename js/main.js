(function () {
  const pages = [
    { id: "home", href: "index.html", label: "Accueil" },
    { id: "library", href: "bibliotheque.html", label: "Bibliothèque" },
    { id: "workshops", href: "ateliers.html", label: "Ateliers bien-être" },
    { id: "bar", href: "bar.html", label: "Le Bar" },
  ];
  const current = document.body.dataset.page;

  const header = document.getElementById("site-header");
  if (header) {
    header.className = "site-header";
    header.innerHTML = `
      <div class="container header-inner">
        <a class="brand" href="index.html" aria-label="Don de Soi, accueil">
          <img src="assets/favicon.svg" alt="" />
          <span>Don de Soi</span>
        </a>
        <button class="nav-toggle" aria-expanded="false" aria-controls="main-nav">Menu</button>
        <nav class="nav" id="main-nav" aria-label="Navigation principale">
          <ul>
            ${pages
              .map(
                (p) =>
                  `<li><a href="${p.href}"${p.id === current ? ' aria-current="page"' : ""}>${p.label}</a></li>`
              )
              .join("")}
          </ul>
        </nav>
      </div>`;
    const toggle = header.querySelector(".nav-toggle");
    const nav = header.querySelector(".nav");
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
    });
  }

  const footer = document.getElementById("site-footer");
  if (footer) {
    footer.className = "site-footer";
    footer.innerHTML = `
      <img class="garland" src="assets/branch.svg" alt="" />
      <div class="container footer-inner">
        <span class="script">Don de Soi</span>
        <p>Bibliothèque de l'amour, du partage, de l'accueil et de la bienveillance.<br />
        Rue de la bienveillance partagée, 415 Mandristar &middot; <a href="mailto:biblio.dds@gmail.com">biblio.dds@gmail.com</a><br />
        Accessible en taxi brousse ou taxi moto</p>
        <p>Fait avec beaucoup d'amour &middot; <a href="admin.html">Espace bénévoles</a></p>
      </div>`;
  }

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!reduce) {
    const layer = document.createElement("div");
    layer.className = "petals";
    layer.setAttribute("aria-hidden", "true");
    for (let i = 0; i < 12; i++) {
      const p = document.createElement("span");
      p.className = "petal";
      p.style.left = Math.round(Math.random() * 100) + "%";
      p.style.animationDuration = 14 + Math.random() * 14 + "s";
      p.style.animationDelay = -Math.random() * 20 + "s";
      p.style.transform = `scale(${0.7 + Math.random() * 0.8})`;
      layer.appendChild(p);
    }
    document.body.appendChild(layer);
  }

  const items = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduce) {
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("visible");
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.12 }
    );
    items.forEach((el) => io.observe(el));
  } else {
    items.forEach((el) => el.classList.add("visible"));
  }
})();
