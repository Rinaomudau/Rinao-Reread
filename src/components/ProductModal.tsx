"use client";

import { useEffect } from "react";
import BookCover from "./BookCover";
import { CONDITION_NOTES, FREE_DELIVERY_OVER, MIN_INSTALMENT_ORDER } from "@/lib/checkout";
import { formatZAR } from "@/lib/format";
import type { Book } from "@/lib/types";

interface Props {
  book: Book;
  inCart: boolean;
  onAdd: (book: Book) => void;
  onBuyNow: (book: Book) => void;
  onClose: () => void;
}

export default function ProductModal({ book, inCart, onAdd, onBuyNow, onClose }: Props) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="modal-wrap" onClick={onClose}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={book.title} onClick={(e) => e.stopPropagation()}>
        <button className="icon-btn modal-x" onClick={onClose} aria-label="Close">✕</button>

        <div className="modal-cover">
          <BookCover book={book} size="lg" />
        </div>

        <div className="modal-info">
          <p className="muted">{book.genre}</p>
          <h2>{book.title}</h2>
          <p className="by">by {book.author}</p>

          <p className="modal-price"><span className="price price-lg">{formatZAR(book.price)}</span></p>
          <p className="muted">Single pre-loved copy. Once it's sold, it's gone.</p>

          <div className="cond-box">
            <strong>Condition: {book.condition}</strong>
            <span>{CONDITION_NOTES[book.condition]}</span>
          </div>

          <p>{book.description}</p>

          <ul className="perks">
            <li>🚚 Free delivery on orders over {formatZAR(FREE_DELIVERY_OVER)}</li>
            <li>🪙 Pay in 2–4 instalments on orders over {formatZAR(MIN_INSTALMENT_ORDER)}</li>
            <li>🍃 Reusing books keeps them out of landfill</li>
          </ul>

          <div className="modal-actions">
            <button className="btn btn-big" disabled={!book.inStock || inCart} onClick={() => onAdd(book)}>
              {!book.inStock ? "Sold out" : inCart ? "✓ In cart" : "Add to cart"}
            </button>
            <button className="btn btn-primary btn-big" disabled={!book.inStock} onClick={() => onBuyNow(book)}>
              Buy now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
