import React, { useEffect, useState } from 'react';
import { Alert, Card, Col, Modal, Row, Spinner } from 'react-bootstrap';
import { Film, Play } from 'lucide-react';
import { fetchHighlights } from '../lib/api';
import { HighlightVideo } from '../types/football';

interface HighlightsViewProps {
  teamName: string;
  season: number;
  seasonLabel: string;
}

export const HighlightsView: React.FC<HighlightsViewProps> = ({
  teamName,
  season,
  seasonLabel,
}) => {
  const [videos, setVideos] = useState<HighlightVideo[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeVideo, setActiveVideo] = useState<HighlightVideo | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    fetchHighlights(teamName, season)
      .then((res) => {
        if (!cancelled) {
          setVideos(res.videos ?? []);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load match highlights.');
          setVideos([]);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [teamName, season]);

  return (
    <div className="d-flex flex-column gap-4">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2">
        <div className="d-flex align-items-center gap-2">
          <Film size={20} className="text-info" />
          <h4 className="mb-0 fw-bold pp-display-font">
            {teamName} · Highlights ({seasonLabel})
          </h4>
        </div>
        <span className="text-secondary small">Click any card to watch in broadcast theater mode</span>
      </div>

      {loading && (
        <Card className="pp-card">
          <Card.Body className="p-5 text-center">
            <Spinner animation="border" variant="info" className="mb-2" />
            <div className="text-secondary small">Loading match highlights...</div>
          </Card.Body>
        </Card>
      )}

      {!loading && error && (
        <Alert variant="warning" className="mb-0">
          {error}
        </Alert>
      )}

      {!loading && !error && videos.length === 0 && (
        <Card className="pp-card">
          <Card.Body className="p-5 text-center text-secondary">
            No highlight videos found for {teamName} in {seasonLabel}.
          </Card.Body>
        </Card>
      )}

      {!loading && videos.length > 0 && (
        <Row className="g-4">
          {videos.map((video) => (
            <Col key={video.id} md={6} lg={4}>
              <Card className="pp-card pp-video-card h-100" onClick={() => setActiveVideo(video)}>
                <div className="pp-video-thumb-wrap">
                  <img
                    src={video.thumbnail}
                    alt={video.title}
                    loading="lazy"
                    className="w-100 h-100 object-fit-cover"
                  />
                  <div className="pp-video-play-overlay">
                    <div
                      className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center shadow"
                      style={{ width: 52, height: 52 }}
                    >
                      <Play size={22} fill="currentColor" />
                    </div>
                  </div>
                </div>
                <Card.Body className="p-3 d-flex flex-column justify-content-between gap-2">
                  <div className="fw-semibold text-white" style={{ fontSize: '0.92rem', lineHeight: 1.35 }}>
                    {video.title}
                  </div>
                  <div className="d-flex justify-content-between align-items-center text-secondary small">
                    <span className="text-truncate me-2">{video.channelTitle}</span>
                    <span className="flex-shrink-0">
                      {video.publishedAt ? new Date(video.publishedAt).toLocaleDateString() : ''}
                    </span>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      )}

      {/* YouTube Modal Player */}
      <Modal
        show={activeVideo !== null}
        onHide={() => setActiveVideo(null)}
        size="lg"
        centered
        contentClassName="bg-dark border border-secondary-subtle"
      >
        <Modal.Header closeButton className="border-secondary-subtle">
          <Modal.Title className="fs-6 fw-bold text-white text-truncate">
            {activeVideo?.title}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body className="p-0 bg-black">
          {activeVideo && (
            <div className="ratio ratio-16x9">
              <iframe
                src={`https://www.youtube.com/embed/${activeVideo.id}?autoplay=1&rel=0`}
                title={activeVideo.title}
                referrerPolicy="strict-origin-when-cross-origin"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            </div>
          )}
        </Modal.Body>
      </Modal>
    </div>
  );
};
