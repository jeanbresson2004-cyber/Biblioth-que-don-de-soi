(function () {
  const U = window.DDS_UTIL;
  const PAGE_SIZE = 12;

  async function load() {
    try {
      return { books: await window.DDS.listBooks(), error: false };
    } catch (err) {
      console.error(err);
      return { books: window.DDS_SAMPLE_BOOKS || [], error: true };
    }
  }

  const latest = document.getElementById("latest-books");
  if (latest) {
    load().then(({ books }) => {
      latest.innerHTML = books.slice(0, 4).map((b) => U.bookCard(b)).join("") ||
        '<p class="empty">Les premiers livres arrivent bientôt.</p>';
    });
  }

  const grid = document.getElementById("book-grid");
  if (!grid) return;

  const search = document.getElementById("search");
  const chipsEl = document.getElementById("chips");
  const count = document.getElementById("result-count");
  const more = document.getElementById("more");
  const notice = document.getElementById("notice");

  let books = [];
  let category = "";
  let shown = PAGE_SIZE;

  function filtered() {
    const q = U.normalize(search.value.trim());
    return books.filter((b) => {
      if (category && b.category !== category) return false;
      if (!q) return true;
      return U.normalize([b.title, b.author, b.category, b.summary].join(" ")).includes(q);
    });
  }

  function render() {
    const list = filtered();
    const visible = list.slice(0, shown);
    if (!list.length) {
      grid.innerHTML = `<div class="empty" style="grid-column:1/-1">
        <img src="assets/daisy.svg" alt="" />
        <h3>Aucun livre ne correspond pour l'instant</h3>
        <p>Essayez un autre mot, ou venez nous le demander : nous adorons chercher ensemble.</p></div>`;
    } else {
      grid.innerHTML = visible.map((b) => U.bookCard(b)).join("");
    }
    count.textContent = list.length
      ? `${list.length} livre${list.length > 1 ? "s" : ""} à découvrir`
      : "";
    more.hidden = list.length <= shown;
  }

  function renderChips() {
    const cats = [...new Set(books.map((b) => b.category).filter(Boolean))].sort((a, b) => a.localeCompare(b, "fr"));
    chipsEl.innerHTML = ["Tous", ...cats]
      .map((c, i) => `<button type="button" class="chip" data-cat="${i === 0 ? "" : U.escape(c)}" aria-pressed="${i === 0}">${U.escape(c)}</button>`)
      .join("");
  }

  chipsEl.addEventListener("click", (e) => {
    const btn = e.target.closest(".chip");
    if (!btn) return;
    category = btn.dataset.cat;
    shown = PAGE_SIZE;
    chipsEl.querySelectorAll(".chip").forEach((c) => c.setAttribute("aria-pressed", String(c === btn)));
    render();
  });
  search.addEventListener("input", () => { shown = PAGE_SIZE; render(); });
  more.addEventListener("click", () => { shown += PAGE_SIZE; render(); });

  load().then((res) => {
    books = res.books;
    if (res.error) {
      notice.hidden = false;
      notice.textContent = "Le catalogue en ligne est momentanément injoignable : voici une sélection d'exemples.";
    } else if (!window.DDS.configured) {
      notice.hidden = false;
      notice.textContent = "Mode démonstration : le catalogue affiché est un exemple.";
    }
    renderChips();
    render();
  });
})();
