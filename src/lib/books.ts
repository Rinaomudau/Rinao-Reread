import { sampleBooks } from "./sample-books";
import { getSupabase } from "./supabase";
import { CONDITIONS, type Book, type Condition } from "./types";

interface BookRow {
  id: string;
  title: string;
  author: string;
  genre: string;
  condition: string;
  price: number;
  description: string | null;
  in_stock: boolean;
  cover_color: string | null;
}

const isCondition = (v: string): v is Condition =>
  (CONDITIONS as readonly string[]).includes(v);

function fromRow(r: BookRow): Book {
  return {
    id: r.id,
    title: r.title,
    author: r.author,
    genre: r.genre,
    condition: isCondition(r.condition) ? r.condition : "Good",
    price: Number(r.price),
    description: r.description ?? "",
    inStock: r.in_stock,
    coverColor: r.cover_color ?? "#444444"
  };
}

export async function getBooks(): Promise<Book[]> {
  const supabase = getSupabase();
  if (!supabase) return sampleBooks;

  const { data, error } = await supabase
    .from("books")
    .select("*")
    .order("title", { ascending: true });

  if (error || !data) {
    console.error("Supabase error, using sample data:", error?.message);
    return sampleBooks;
  }
  return (data as BookRow[]).map(fromRow);
}

