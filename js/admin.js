(function () {
  const DDS = window.DDS;
  const U = window.DDS_UTIL;
  const $ = (id) => document.getElementById(id);

  const loginView = $("login-view");
  const adminView = $("admin-view");
  const demoBanner = $("demo-banner");
  const form = $("book-form");
  const formMsg = $("form-msg");
  const listEl = $("admin-list");

  let books = [];
  let session = null;

  function say(el, text, type) {
    el.hidden = !text;
    el.textContent = text || "";
    el.className = "msg " + (type || "info");
  }

  function readableError(err) {
    const m = (err && err.message) || "Une erreur est survenue.";
    if (/Invalid login/i.test(m)) return "E-mail ou mot de passe incorrect.";
    if (/row-level security|permission|JWT/i.test(m)) return "Action non autorisée : veuillez vous reconnecter.";
    return m;
  }

  function showView() {
    const logged = !DDS.configured || Boolean(session);
    loginView.hidden = logged;
    adminView.hidden = !logged;
    demoBanner.hidden = DDS.configured;
    if (logged) {
      $("who").textContent = DDS.configured
        ? "Connecté en tant que " + (session.user.email || "administrateur")
        : "Mode démonstration";
      $("logout").hidden = !DDS.configured;
      refresh();
    }
  }

  async function refresh() {
    try {
      books = await DDS.listBooks();
    } catch (err) {
      say(formMsg, readableError(err), "error");
      books = [];
    }
    renderCategories();
    renderList();
  }

  function renderCategories() {
    const cats = [...new Set(books.map((b) => b.category).filter(Boolean))].sort((a, b) => a.localeCompare(b, "fr"));
    $("categories").innerHTML = cats.map((c) => `<option value="${U.escape(c)}"></option>`).join("");
  }

  function renderList() {
    const q = U.normalize($("admin-search").value.trim());
    const list = books.filter((b) => !q || U.normalize([b.title, b.author, b.category].join(" ")).includes(q));
    $("total").textContent = books.length;
    if (!list.length) {
      listEl.innerHTML = '<p class="empty">Aucun livre pour le moment. Ajoutez le premier !</p>';
      return;
    }
    listEl.innerHTML = list
      .map(
        (b) => `
      <div class="admin-row" data-id="${U.escape(b.id)}">
        <div>
          <strong>${U.escape(b.title)}</strong>
          <small>${U.escape(b.author || "Auteur inconnu")}${b.category ? " · " + U.escape(b.category) : ""}</small>
        </div>
        <div class="actions">
          <button type="button" class="btn btn-sm btn-soft" data-act="toggle" aria-pressed="${b.available !== false}">${b.available === false ? "Emprunté" : "Disponible"}</button>
          <button type="button" class="btn btn-sm btn-soft" data-act="edit">Modifier</button>
          <button type="button" class="btn btn-sm btn-danger" data-act="delete">Supprimer</button>
        </div>
      </div>`
      )
      .join("");
  }

  function resetForm() {
    form.reset();
    $("book-id").value = "";
    $("available").checked = true;
    $("form-title").textContent = "Ajouter un livre";
    $("submit-btn").textContent = "Ajouter le livre";
    $("cancel-edit").hidden = true;
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const title = $("title").value.trim();
    if (!title) {
      say(formMsg, "Le titre est obligatoire.", "error");
      $("title").focus();
      return;
    }
    const cover = $("cover").value.trim();
    if (cover && !U.safeUrl(cover)) {
      say(formMsg, "L'adresse de la couverture doit commencer par https://", "error");
      return;
    }
    const payload = {
      title,
      author: $("author").value.trim() || null,
      category: $("category").value.trim() || null,
      summary: $("summary").value.trim() || null,
      cover_url: cover || null,
      available: $("available").checked,
    };
    const id = $("book-id").value;
    try {
      if (id) await DDS.updateBook(id, payload);
      else await DDS.addBook(payload);
      say(formMsg, id ? "Livre modifié avec amour." : "Livre ajouté à la bibliothèque.", "success");
      resetForm();
      await refresh();
    } catch (err) {
      say(formMsg, readableError(err), "error");
    }
  });

  $("cancel-edit").addEventListener("click", () => { resetForm(); say(formMsg, ""); });
  $("admin-search").addEventListener("input", renderList);

  listEl.addEventListener("click", async (e) => {
    const btn = e.target.closest("button[data-act]");
    if (!btn) return;
    const id = btn.closest(".admin-row").dataset.id;
    const book = books.find((b) => String(b.id) === id);
    if (!book) return;
    try {
      if (btn.dataset.act === "toggle") {
        await DDS.updateBook(id, { available: book.available === false });
        await refresh();
      } else if (btn.dataset.act === "delete") {
        if (!confirm(`Supprimer « ${book.title} » ?`)) return;
        await DDS.deleteBook(id);
        say(formMsg, "Livre supprimé.", "success");
        await refresh();
      } else if (btn.dataset.act === "edit") {
        $("book-id").value = book.id;
        $("title").value = book.title || "";
        $("author").value = book.author || "";
        $("category").value = book.category || "";
        $("summary").value = book.summary || "";
        $("cover").value = book.cover_url || "";
        $("available").checked = book.available !== false;
        $("form-title").textContent = "Modifier le livre";
        $("submit-btn").textContent = "Enregistrer";
        $("cancel-edit").hidden = false;
        say(formMsg, "");
        $("title").focus();
        form.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    } catch (err) {
      say(formMsg, readableError(err), "error");
    }
  });

  $("login-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const msg = $("login-msg");
    say(msg, "");
    try {
      await DDS.signIn($("email").value.trim(), $("password").value);
      session = await DDS.getSession();
      $("password").value = "";
      showView();
    } catch (err) {
      say(msg, readableError(err), "error");
    }
  });

  $("logout").addEventListener("click", async () => {
    await DDS.signOut();
    session = null;
    showView();
  });

  $("reset-demo").addEventListener("click", () => {
    DDS.resetDemo();
    resetForm();
    refresh();
  });

  DDS.getSession().then((s) => { session = s; showView(); });
})();
