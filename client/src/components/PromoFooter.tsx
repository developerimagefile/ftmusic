const BOOK_LIST = [
  {
    title: 'Advanced Guitar Chords',
    image: '/images/chord_books.png',
    url: 'https://www.flametreepublishing.com/Easy-to-Use-Book-Series-List.html',
  },
  {
    title: "Beginner's Guide to Reading Music",
    image: '/images/chord_books2.jpg',
    url: 'https://www.flametreepublishing.com/Easy-to-Use-Book-Series-List.html',
  },
  {
    title: 'Chords for Kids',
    image: '/images/books-3col.png',
    url: 'https://www.flametreepublishing.com/Easy-to-Use-Book-Series-List.html',
  },
  {
    title: 'How to Use Popular Chords',
    image: '/images/chord_books_mobile.jpg',
    url: 'https://www.flametreepublishing.com/How-to-Use-Popular-Chords-ISBN-9781787552982.html',
  },
];

export function PromoFooter() {
  return (
    <footer className="promo-footer">
      <div className="newsletter-banner">
        <p className="newsletter-text">
          <strong>Enjoy 10% off your first book order</strong> when you sign up for the Flame Tree
          newsletter
        </p>
        <a
          href="https://www.flametreepublishing.com/newsletter.html"
          target="_blank"
          rel="noreferrer"
          className="newsletter-btn"
        >
          Sign up
        </a>
      </div>

      <div className="books-section">
        <p className="books-intro">
          <strong>FLAME TREE MUSIC BOOKS</strong> has created a series of best-selling, easy-to-use
          music books designed for players of all abilities and ages. Created for musicians, by
          musicians, these books offer a quick and practical resource for those playing on their own
          or with a band.
        </p>
        <div className="books-grid">
          {BOOK_LIST.map((book) => (
            <a
              key={book.title}
              href={book.url}
              target="_blank"
              rel="noreferrer"
              className="book-card"
              title={book.title}
            >
              <img src={book.image} alt={book.title} loading="lazy" />
            </a>
          ))}
        </div>
        <div className="see-all-books-wrap">
          <a
            href="https://www.flametreepublishing.com/music-book-list.html"
            target="_blank"
            rel="noreferrer"
            className="see-all-books-link"
          >
            See all music books
          </a>
        </div>
      </div>

      <div className="copyright-bar">© Copyright 2026 - Flame Tree Publishing</div>
    </footer>
  );
}
