import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../api/client';
import { useAudioPlayer } from '../hooks/useAudioPlayer';
import { PromoFooter } from '../components/PromoFooter';
import type { BookExample } from '../types/music';

export const ExamplesPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { activeId, play, stop } = useAudioPlayer();

  const initialPage = searchParams.get('page') || '';
  const [pageInput, setPageInput] = useState(initialPage);
  const [examples, setExamples] = useState<BookExample[]>([]);
  const [selected, setSelected] = useState<BookExample | null>(null);
  const [notFoundPage, setNotFoundPage] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getExamples()
      .then((list) => {
        setExamples(list);
        if (initialPage) {
          const num = Number(initialPage);
          const match = list.find((e) => e.pageStart === num || e.pageEnd === num);
          if (match) {
            setSelected(match);
            setNotFoundPage(null);
          } else {
            setNotFoundPage(initialPage);
            setSelected(list[0] || null);
          }
        } else {
          setSelected(list[0] || null);
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [initialPage]);

  const handlePageSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(pageInput.trim());
    if (!pageInput.trim() || Number.isNaN(num)) return;

    const match = examples.find((ex) => ex.pageStart === num || ex.pageEnd === num);
    if (match) {
      setSelected(match);
      setNotFoundPage(null);
      setSearchParams({ page: String(num) });
      stop();
    } else {
      setNotFoundPage(pageInput.trim());
    }
  };

  const isPlaying = activeId === `example-${selected?.id}`;

  return (
    <div className="examples-workspace">
      <div className="examples-grid">
        <div className="examples-left">
          <p className="intro-lead">
            <span className="text-brand">Welcome to Flame Tree Music</span> offering simple access
            to an extensive, considered range of chords, scales and examples, for both{' '}
            <strong>guitar and keyboard</strong>.
          </p>

          <form onSubmit={handlePageSearch} className="page-search-form">
            <label htmlFor="page-number-input" className="examples-page-label">
              Page Number:
            </label>
            <input
              id="page-number-input"
              type="number"
              min={1}
              value={pageInput}
              onChange={(e) => setPageInput(e.target.value)}
              className="page-number-input"
            />
            <button type="submit" className="examples-go-btn">
              Go
            </button>
          </form>

          <p className="examples-subcopy">
            Just type in the page number related to the{' '}
            <a
              href="https://www.flametreepublishing.com/How-to-Use-Popular-Chords-ISBN-9781787552982.html"
              target="_blank"
              rel="noreferrer"
            >
              How to Use Popular Chords
            </a>{' '}
            book to view the example sheet music and listen to the sample.
          </p>

          {notFoundPage && (
            <div className="status-banner is-error">
              This page ({notFoundPage}) has no example.
            </div>
          )}

          {loading && <div className="status-banner">Loading examples…</div>}

          {selected && (
            <div className="example-details-body">
              <h1 className="example-title-big">{selected.title}</h1>
              <div className="example-book-name">
                <em>
                  <strong>How to Use Popular Chords</strong>
                </em>
              </div>
              <div className="example-page-range">
                Example Page {selected.pageStart} - {selected.pageEnd}
              </div>
              <p className="example-description">{selected.description}</p>

              {selected.audioUrl && (
                <button
                  type="button"
                  className="example-hear-btn"
                  onClick={() =>
                    isPlaying
                      ? stop()
                      : play(`example-${selected.id}`, selected.audioUrl)
                  }
                  aria-label={isPlaying ? 'Pause Example' : 'Hear the Example'}
                >
                  <img
                    src={
                      isPlaying
                        ? '/images/listen-button-over.png'
                        : '/images/listen-button.png'
                    }
                    alt=""
                    className="example-hear-icon"
                  />
                  <span className="example-hear-text">
                    <span className="text-brand">HEAR</span> the Example
                  </span>
                </button>
              )}
            </div>
          )}
        </div>

        <div className="examples-right">
          {selected?.imageUrl ? (
            <img
              src={selected.imageUrl}
              alt={selected.title}
              className="example-sheet-img"
            />
          ) : (
            !loading && <p className="empty-voicing">No sheet music image available.</p>
          )}
        </div>
      </div>

      <PromoFooter />
    </div>
  );
};
