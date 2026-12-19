import Storefront from "@/components/Storefront";
import { getBooks } from "@/lib/books";

export const revalidate = 60; // refresh catalogue at most once a minute

export default async function Home() {
  const books = await getBooks();
  return <Storefront books={books} />;
}
