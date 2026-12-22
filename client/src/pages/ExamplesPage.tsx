import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Volume2, Pause } from 'lucide-react';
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
      <div className="examples-search-panel">
        <h1 className="examples-heading">
          <span className="text-brand">Examples</span> — <em>How to Use Popular Chords</em>
        </h1>
        <p className="examples-subcopy">
          Type in the page number from the{' '}
          <a
            href="https://www.flametreepublishing.com/How-to-Use-Popular-Chords-ISBN-9781787552982.html"
            target="_blank"
            rel="noreferrer"
          >
            How to Use Popular Chords
          </a>{' '}
          book to view the example sheet music and listen to the audio sample, or select an
          example below.
        </p>

        <form onSubmit={handlePageSearch} className="page-search-form">
          <label htmlFor="page-number-input" className="selector-label">
            Book Page Number:
          </label>
          <input
            id="page-number-input"
            type="number"
            min={1}
            placeholder="e.g. 113"
            value={pageInput}
            onChange={(e) => setPageInput(e.target.value)}
            className="page-number-input"
          />
          <button type="submit" className="search-submit-btn">
            <Search size={16} />
            <span>Find Example</span>
          </button>
        </form>

        {notFoundPage && (
          <div className="status-banner is-error">
            Page {notFoundPage} has no example. Try selecting one from the list below.
          </div>
        )}

        {examples.length > 0 && (
          <div className="examples-quick-list">
            <label className="selector-group">
              <span className="selector-label">Browse All Examples:</span>
              <select
                value={selected?.id ?? ''}
                onChange={(e) => {
                  const found = examples.find((x) => x.id === Number(e.target.value));
                  if (found) {
                    setSelected(found);
                    setNotFoundPage(null);
                    setPageInput(String(found.pageStart));
                    setSearchParams({ page: String(found.pageStart) });
                    stop();
                  }
                }}
                className="select-input select-chord"
              >
                {examples.map((ex) => (
                  <option key={ex.id} value={ex.id}>
                    pp. {ex.pageStart}–{ex.pageEnd}: {ex.title}
                  </option>
                ))}
              </select>
            </label>
          </div>
        )}
      </div>

      {loading && <div className="status-banner">Loading examples…</div>}

      {selected && (
        <div className="example-detail-grid">
          <div className="example-info-card">
            <span className="example-page-badge">
              Example Page {selected.pageStart} – {selected.pageEnd}
            </span>
            <h2 className="example-title">{selected.title}</h2>
            <p className="example-description">{selected.description}</p>

            {selected.audioUrl && (
              <button
                type="button"
                className={`audio-btn example-play-btn ${isPlaying ? 'playing' : ''}`}
                onClick={() =>
                  isPlaying
                    ? stop()
                    : play(`example-${selected.id}`, selected.audioUrl)
                }
              >
                {isPlaying ? <Pause size={18} /> : <Volume2 size={18} />}
                <span>
                  {isPlaying ? 'Pause Example' : 'HEAR the Example'}
                </span>
              </button>
            )}
          </div>

          <div className="example-sheet-card">
            {selected.imageUrl ? (
              <img
                src={selected.imageUrl}
                alt={selected.title}
                className="example-sheet-img"
              />
            ) : (
              <p className="empty-voicing">No sheet music image available.</p>
            )}
          </div>
        </div>
      )}

      <PromoFooter />
    </div>
  );
};
