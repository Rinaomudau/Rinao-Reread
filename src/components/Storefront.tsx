"use client";

import { useEffect, useMemo, useState } from "react";
import BookCard from "./BookCard";
import BookCover from "./BookCover";
import Cart from "./Cart";
import Logo from "./Logo";
import ProductModal from "./ProductModal";
import { FREE_DELIVERY_OVER, MIN_INSTALMENT_ORDER } from "@/lib/checkout";
import { formatZAR } from "@/lib/format";
import { CONDITIONS, type Book, type Condition, type SortKey } from "@/lib/types";

const STORAGE_KEY = "rinao-cart";

function Shelf({ title, books, onOpen }: { title: string; books: Book[]; onOpen: (b: Book) => void }) {
  if (books.length === 0) return null;
  return (
    <section className="shelf">
      <h2>{title}</h2>
      <div className="shelf-row">
        {books.map((b) => (
          <button key={b.id} className="shelf-item" onClick={() => onOpen(b)}>
            <BookCover book={b} size="sm" />
            <span className="shelf-title">{b.title}</span>
            <span className="price">{formatZAR(b.price)}</span>
          </button>
        ))}
      </div>
    </section>
  );
}

export default function Storefront({ books }: { books: Book[] }) {
  const priceCeil = useMemo(() => Math.max(0, ...books.map((b) => b.price)), [books]);

  const [query, setQuery] = useState("");
  const [genre, setGenre] = useState("All");
  const [conditions, setConditions] = useState<Condition[]>([]);
  const [maxPrice, setMaxPrice] = useState<number | null>(null);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sort, setSort] = useState<SortKey>("title");
  const [showFilters, setShowFilters] = useState(false);

  const [cartIds, setCartIds] = useState<string[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [active, setActive] = useState<Book | null>(null);

  // Restore cart (guarded: storage can be unavailable)
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) setCartIds(JSON.parse(saved) as string[]);
    } catch {
      /* ignore */
    }
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cartIds));
    } catch {
      /* ignore */
    }
  }, [cartIds]);

  const genres = useMemo(() => ["All", ...Array.from(new Set(books.map((b) => b.genre))).sort()], [books]);
  const genreCount = (g: string) => (g === "All" ? books.length : books.filter((b) => b.genre === g).length);
  const effectiveMax = maxPrice ?? priceCeil;

  const filtersActive =
    query.trim() !== "" || genre !== "All" || conditions.length > 0 || effectiveMax < priceCeil || inStockOnly;

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = books.filter(
      (b) =>
        (genre === "All" || b.genre === genre) &&
        (conditions.length === 0 || conditions.includes(b.condition)) &&
        b.price <= effectiveMax &&
        (!inStockOnly || b.inStock) &&
        (!q || b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q) || b.genre.toLowerCase().includes(q))
    );
    return [...list].sort((a, b) =>
      sort === "price-asc" ? a.price - b.price : sort === "price-desc" ? b.price - a.price : a.title.localeCompare(b.title)
    );
  }, [books, query, genre, conditions, effectiveMax, inStockOnly, sort]);

  const cartBooks = useMemo(
    () => cartIds.map((id) => books.find((b) => b.id === id)).filter((b): b is Book => Boolean(b)),
    [cartIds, books]
  );

  const add = (b: Book) => setCartIds((ids) => (ids.includes(b.id) ? ids : [...ids, b.id]));
  const remove = (id: string) => setCartIds((ids) => ids.filter((x) => x !== id));
  const buyNow = (b: Book) => {
    add(b);
    setActive(null);
    setCartOpen(true);
  };
  const toggleCondition = (c: Condition) =>
    setConditions((cs) => (cs.includes(c) ? cs.filter((x) => x !== c) : [...cs, c]));
  const reset = () => {
    setQuery("");
    setGenre("All");
    setConditions([]);
    setMaxPrice(null);
    setInStockOnly(false);
  };

  const underSixty = books.filter((b) => b.inStock && b.price <= 60).slice(0, 8);
  const likeNew = books.filter((b) => b.inStock && b.condition === "Like New").slice(0, 8);

  return (
    <>
      <div className="promo">
        🚚 Free delivery over {formatZAR(FREE_DELIVERY_OVER)} · 🪙 Pay in instalments from {formatZAR(MIN_INSTALMENT_ORDER)} · 🍃 Give books a second life
      </div>

      <header className="head">
        <div className="wrap head-inner">
          <a className="brand" href="#top" aria-label="RinaoReRead home">
            <Logo size={40} />
            <span>RinaoReRead</span>
          </a>
          <form className="search" role="search" onSubmit={(e) => e.preventDefault()}>
            <select value={genre} onChange={(e) => setGenre(e.target.value)} aria-label="Category">
              {genres.map((g) => <option key={g}>{g}</option>)}
            </select>
            <input type="search" placeholder="Search title, author or genre" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search books" />
            <button type="submit" aria-label="Search">🔍</button>
          </form>
          <button className="cart-btn" onClick={() => setCartOpen(true)}>
            🛒 Cart <span className="cart-count">{cartBooks.length}</span>
          </button>
        </div>
        <nav className="navstrip" aria-label="Categories">
          <div className="wrap navstrip-in">
            {genres.map((g) => (
              <button key={g} className={g === genre ? "on" : ""} onClick={() => setGenre(g)}>{g}</button>
            ))}
          </div>
        </nav>
      </header>

      <section className="banner" id="top">
        <div className="wrap banner-in">
          <div>
            <h1>Pre-loved books.<br />Brand-new stories.</h1>
            <p>Buy and sell second-hand books at honest prices. Every cover below is a one-of-a-kind copy.</p>
            <div className="pills">
              <span className="pill">Buy &amp; Sell</span>
              <span className="pill pill-green">♥ Pre-loved</span>
              <span className="pill pill-green">🍃 Eco-friendly</span>
            </div>
          </div>
          <div className="banner-books" aria-hidden="true">
            {books.filter((b) => b.inStock).slice(0, 4).map((b, i) => (
              <div key={b.id} className={`fan fan-${i}`}><BookCover book={b} size="md" /></div>
            ))}
          </div>
        </div>
      </section>

      <main className="wrap">
        {!filtersActive && (
          <>
            <Shelf title="Under R60" books={underSixty} onOpen={setActive} />
            <Shelf title="Like New picks" books={likeNew} onOpen={setActive} />
          </>
        )}

        <div className="layout">
          <button className="btn filter-toggle" onClick={() => setShowFilters((s) => !s)}>
            {showFilters ? "Hide filters" : "Show filters"}
          </button>

          <aside className={"sidebar" + (showFilters ? " open" : "")} aria-label="Filters">
            <div className="fgroup">
              <h4>Category</h4>
              {genres.map((g) => (
                <label key={g} className="check">
                  <input type="radio" name="genre" checked={genre === g} onChange={() => setGenre(g)} />
                  {g} <span className="muted">({genreCount(g)})</span>
                </label>
              ))}
            </div>
            <div className="fgroup">
              <h4>Condition</h4>
              {CONDITIONS.map((c) => (
                <label key={c} className="check">
                  <input type="checkbox" checked={conditions.includes(c)} onChange={() => toggleCondition(c)} />
                  {c}
                </label>
              ))}
            </div>
            <div className="fgroup">
              <h4>Max price: {formatZAR(effectiveMax)}</h4>
              <input type="range" min={0} max={priceCeil} step={5} value={effectiveMax} onChange={(e) => setMaxPrice(Number(e.target.value))} aria-label="Maximum price" />
            </div>
            <div className="fgroup">
              <label className="check">
                <input type="checkbox" checked={inStockOnly} onChange={(e) => setInStockOnly(e.target.checked)} />
                Hide sold books
              </label>
            </div>
            {filtersActive && <button className="link" onClick={reset}>Clear all filters</button>}
          </aside>

          <section className="results">
            <div className="results-bar">
              <p className="muted">{visible.length} book{visible.length === 1 ? "" : "s"}{genre !== "All" ? ` in ${genre}` : ""}</p>
              <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)} aria-label="Sort by">
                <option value="title">Sort: Title A–Z</option>
                <option value="price-asc">Sort: Price low to high</option>
                <option value="price-desc">Sort: Price high to low</option>
              </select>
            </div>

            {visible.length === 0 ? (
              <p className="notice">No books match. Try clearing a filter.</p>
            ) : (
              <div className="grid">
                {visible.map((b) => (
                  <BookCard key={b.id} book={b} inCart={cartIds.includes(b.id)} onAdd={add} onOpen={setActive} />
                ))}
              </div>
            )}
          </section>
        </div>
      </main>

      <footer className="foot">
        <div className="wrap">
          <strong>RinaoReRead</strong> · Cape Town · Give books a second life.
          <p className="muted">Demo store: orders and payments are simulated.</p>
        </div>
      </footer>

      {active && (
        <ProductModal book={active} inCart={cartIds.includes(active.id)} onAdd={add} onBuyNow={buyNow} onClose={() => setActive(null)} />
      )}

      {cartOpen && (
        <>
          <div className="backdrop" onClick={() => setCartOpen(false)} />
          <Cart items={cartBooks} onRemove={remove} onClear={() => setCartIds([])} onClose={() => setCartOpen(false)} />
        </>
      )}
    </>
  );
}
