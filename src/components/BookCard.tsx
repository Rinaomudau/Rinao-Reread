import BookCover from "./BookCover";
import { formatZAR } from "@/lib/format";
import type { Book } from "@/lib/types";

interface Props {
  book: Book;
  inCart: boolean;
  onAdd: (book: Book) => void;
  onOpen: (book: Book) => void;
}

export default function BookCard({ book, inCart, onAdd, onOpen }: Props) {
  return (
    <article className="pcard">
      <button className="cover-btn" onClick={() => onOpen(book)} aria-label={`View ${book.title}`}>
        <BookCover book={book} size="md" />
        {!book.inStock && <span className="ribbon">Sold</span>}
      </button>
      <div className="pcard-body">
        <button className="title-link" onClick={() => onOpen(book)}>{book.title}</button>
        <p className="muted">by {book.author}</p>
        <div className="tags">
          <span className="tag">{book.genre}</span>
          <span className="tag tag-cond">{book.condition}</span>
        </div>
        <div className="price-row">
          <span className="price">{formatZAR(book.price)}</span>
        </div>
        <button className="btn btn-block" disabled={!book.inStock || inCart} onClick={() => onAdd(book)}>
          {!book.inStock ? "Sold out" : inCart ? "✓ In cart" : "Add to cart"}
        </button>
      </div>
    </article>
  );
}
