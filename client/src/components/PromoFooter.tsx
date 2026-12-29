const BOOK_LIST = [
  {
    title: 'Advanced Guitar Chords',
    image: 'https://www.flametreepublishing.com/ProductImages/advanced-guitar-chords-isbn-9781847869494.1.jpg',
    url: 'https://www.flametreepublishing.com/advanced-guitar-chords-isbn-9781847869494.html',
  },
  {
    title: "Advanced Piano Chords",
    image: 'https://www.flametreepublishing.com/ProductImages/advanced-piano-chords-isbn-9780857753755.1.jpg',
    url: 'https://www.flametreepublishing.com/advanced-piano-chords-isbn-9780857753755.html',
  },
   {
    title: "Beginner's Guide to Reading Music",
    image: 'https://www.flametreepublishing.com/ProductImages/beginners-guide-to-reading-music-isbn-9781847869500.1.jpg',
    url: 'https://www.flametreepublishing.com/beginners-guide-to-reading-music-isbn-9781847869500.html',
  },
  {
    title: 'Chords For Kids',
    image: 'https://www.flametreepublishing.com/ProductImages/chords-for-kids-isbn-9781847866554.1.jpg',
    url: 'https://www.flametreepublishing.com/chords-for-kids-isbn-9781847866554.html',
  },
  {
    title: 'How To Play Electric Guitar',
    image: 'https://www.flametreepublishing.com/ProductImages/how-to-play-electric-guitar-isbn-9781847867162.1.jpg',
    url: 'https://www.flametreepublishing.com/how-to-play-electric-guitar-isbn-9781847867162.html',
  },
  {
    title: 'How To Read Music',
    image: 'https://www.flametreepublishing.com/ProductImages/how-to-read-music-isbn-9781847863058.1.jpg',
    url: 'https://www.flametreepublishing.com/how-to-read-music-isbn-9781847863058.html',
  },
 
  {
    title: 'Scales &amp; Modes',
    image: 'https://www.flametreepublishing.com/ProductImages/scales-&amp;-modes-isbn-9781847866547.1.jpg',
    url: 'https://www.flametreepublishing.com/scales-&amp;-modes-isbn-9781847866547.html',
  },
  {
    title: 'How To Play Bass Guitar',
    image: 'https://www.flametreepublishing.com/ProductImages/how-to-play-bass-guitar-isbn-9781847867025.1.jpg',
    url: 'https://www.flametreepublishing.com/how-to-play-bass-guitar-isbn-9781847867025.html',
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
