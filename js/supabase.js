(function () {
  const cfg = window.DDS_CONFIG || {};
  const configured = Boolean(cfg.supabaseUrl && cfg.supabaseAnonKey && window.supabase);
  const client = configured ? window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey) : null;

  const DEMO_KEY = "dds_demo_books";

  function demoRead() {
    try {
      const raw = localStorage.getItem(DEMO_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return (window.DDS_SAMPLE_BOOKS || []).map((b) => ({ ...b }));
  }
  function demoWrite(list) {
    try { localStorage.setItem(DEMO_KEY, JSON.stringify(list)); } catch (e) {}
  }

  const sortRecent = (list) => list.slice().sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

  const api = {
    configured,
    client,

    async listBooks() {
      if (!configured) return sortRecent(demoRead());
      const { data, error } = await client.from("books").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },

    async addBook(book) {
      if (!configured) {
        const list = demoRead();
        list.push({ ...book, id: "demo-" + Date.now(), created_at: new Date().toISOString() });
        demoWrite(list);
        return;
      }
      const { error } = await client.from("books").insert(book);
      if (error) throw error;
    },

    async updateBook(id, patch) {
      if (!configured) {
        demoWrite(demoRead().map((b) => (b.id === id ? { ...b, ...patch } : b)));
        return;
      }
      const { error } = await client.from("books").update(patch).eq("id", id);
      if (error) throw error;
    },

    async deleteBook(id) {
      if (!configured) {
        demoWrite(demoRead().filter((b) => b.id !== id));
        return;
      }
      const { error } = await client.from("books").delete().eq("id", id);
      if (error) throw error;
    },

    async getSession() {
      if (!configured) return null;
      const { data } = await client.auth.getSession();
      return data.session;
    },
    async signIn(email, password) {
      const { error } = await client.auth.signInWithPassword({ email, password });
      if (error) throw error;
    },
    async signOut() {
      if (configured) await client.auth.signOut();
    },
    resetDemo() {
      try { localStorage.removeItem(DEMO_KEY); } catch (e) {}
    },
  };

  window.DDS = api;

  window.DDS_UTIL = {
    escape(str) {
      return String(str == null ? "" : str).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    },
    safeUrl(url) {
      try {
        const u = new URL(url);
        return u.protocol === "https:" || u.protocol === "http:" ? u.href : "";
      } catch (e) { return ""; }
    },
    normalize(str) {
      return String(str || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    },
    bookCard(b) {
      const e = this.escape.bind(this);
      const palettes = [["#fde1ea", "#e6d9f5"], ["#ffe3d1", "#fde1ea"], ["#e3f0de", "#e6d9f5"], ["#e6d9f5", "#ffe3d1"], ["#fde1ea", "#e3f0de"]];
      let h = 0;
      for (const ch of b.title || "") h = (h * 31 + ch.charCodeAt(0)) >>> 0;
      const [c1, c2] = palettes[h % palettes.length];
      const flower = h % 2 ? "assets/daisy.svg" : "assets/peony.svg";
      const cover = this.safeUrl(b.cover_url);
      const art = cover
        ? `<img class="cover" src="${e(cover)}" alt="Couverture de ${e(b.title)}" loading="lazy" referrerpolicy="no-referrer" />`
        : `<span class="mono" aria-hidden="true">${e((b.title || "?").trim().charAt(0).toUpperCase())}</span><img class="deco" src="${flower}" alt="" />`;
      return `
        <article class="book">
          <div class="book-cover" style="--c1:${c1};--c2:${c2}">${art}</div>
          <div class="book-body">
            <h3>${e(b.title)}</h3>
            <p class="book-author">${e(b.author || "Auteur inconnu")}</p>
            ${b.summary ? `<p class="book-summary">${e(b.summary)}</p>` : ""}
            <div class="book-tags">
              ${b.category ? `<span class="pill">${e(b.category)}</span>` : ""}
              <span class="pill ${b.available === false ? "off" : "ok"}">${b.available === false ? "Emprunté" : "Disponible"}</span>
            </div>
          </div>
        </article>`;
    },
  };
})();
