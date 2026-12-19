import type { Book } from "./types";

/** Fallback catalogue used when Supabase is not configured. */
export const sampleBooks: Book[] = [
  { id: "1", title: "Long Walk to Freedom", author: "Nelson Mandela", genre: "Biography", condition: "Good", price: 90, description: "The autobiography of Nelson Mandela. Paperback, light shelf wear.", inStock: true, coverColor: "#2f5d50" },
  { id: "2", title: "Born a Crime", author: "Trevor Noah", genre: "Biography", condition: "Like New", price: 110, description: "Stories from a South African childhood. Barely read.", inStock: true, coverColor: "#c0392b" },
  { id: "3", title: "Cry, the Beloved Country", author: "Alan Paton", genre: "Fiction", condition: "Fair", price: 55, description: "Classic South African novel. Yellowed pages, strong spine.", inStock: true, coverColor: "#7a5c2e" },
  { id: "4", title: "Disgrace", author: "J.M. Coetzee", genre: "Fiction", condition: "Good", price: 75, description: "Booker Prize winner. Clean pages, small crease on cover.", inStock: true, coverColor: "#34495e" },
  { id: "5", title: "The Alchemist", author: "Paulo Coelho", genre: "Fiction", condition: "Good", price: 60, description: "A fable about following your dream.", inStock: true, coverColor: "#d68910" },
  { id: "6", title: "Atomic Habits", author: "James Clear", genre: "Self-Help", condition: "Like New", price: 130, description: "Tiny changes, remarkable results. Hardcover.", inStock: true, coverColor: "#1f6f8b" },
  { id: "7", title: "Rich Dad Poor Dad", author: "Robert Kiyosaki", genre: "Finance", condition: "Fair", price: 50, description: "Personal finance classic. Notes in margins.", inStock: true, coverColor: "#6c3483" },
  { id: "8", title: "A Brief History of Time", author: "Stephen Hawking", genre: "Science", condition: "Good", price: 85, description: "From the Big Bang to black holes.", inStock: true, coverColor: "#17202a" },
  { id: "9", title: "Clean Code", author: "Robert C. Martin", genre: "Technology", condition: "Good", price: 220, description: "A handbook of agile software craftsmanship.", inStock: true, coverColor: "#1e8449" },
  { id: "10", title: "Harry Potter and the Philosopher's Stone", author: "J.K. Rowling", genre: "Children", condition: "Well Loved", price: 40, description: "Cracked spine but every page is there.", inStock: true, coverColor: "#922b21" },
  { id: "11", title: "Things Fall Apart", author: "Chinua Achebe", genre: "Fiction", condition: "Good", price: 65, description: "A landmark of African literature.", inStock: false, coverColor: "#a04000" },
  { id: "12", title: "Sapiens", author: "Yuval Noah Harari", genre: "History", condition: "Like New", price: 140, description: "A brief history of humankind.", inStock: true, coverColor: "#b7950b" }
];
