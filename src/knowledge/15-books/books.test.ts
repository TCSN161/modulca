import { describe, expect, it } from "vitest";
import { BOOK_REGISTRY } from "./_registry";

const withIsbn = BOOK_REGISTRY.filter((b) => b.isbn);

/** ISBN-10 (the Amazon product code of a printed book) from an ISBN-13. */
function isbn10(isbn13: string): string {
  const body = isbn13.slice(3, 12);
  const sum = [...body].reduce((total, digit, i) => total + Number(digit) * (10 - i), 0);
  const check = (11 - (sum % 11)) % 11;
  return body + (check === 10 ? "X" : check);
}

describe("book registry", () => {
  it.each(withIsbn.map((b) => [b.title, b]))("%s: the ISBN is valid and the shop link opens the same book", (_title, book) => {
    const sum = [...book.isbn!].reduce((total, digit, i) => total + Number(digit) * (i % 2 ? 3 : 1), 0);
    expect(sum % 10).toBe(0);
    expect(book.url).toContain(`/dp/${isbn10(book.isbn!)}`);
  });

  it("shows no shop price: we do not track them", () => {
    expect(BOOK_REGISTRY.filter((b) => b.cost)).toEqual([]);
  });
});
