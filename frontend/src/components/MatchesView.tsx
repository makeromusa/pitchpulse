import React, { useMemo, useState } from 'react';
import { Badge, Button, ButtonGroup, Card, Col, Row } from 'react-bootstrap';
import { Calendar, CheckCircle2, Clock } from 'lucide-react';
import { Match, Team } from '../types/football';

interface MatchesViewProps {
  matches: Match[];
  selectedTeam: Team;
}

type MatchFilter = 'ALL' | 'FINISHED' | 'SCHEDULED';

export const MatchesView: React.FC<MatchesViewProps> = ({ matches, selectedTeam }) => {
  const [filter, setFilter] = useState<MatchFilter>('ALL');

  const clubMatches = useMemo(() => {
    return matches
      .filter(
        (m) =>
          m.homeTeam.id === selectedTeam.id ||
          m.awayTeam.id === selectedTeam.id ||
          m.homeTeam.name === selectedTeam.name ||
          m.awayTeam.name === selectedTeam.name
      )
      .sort((a, b) => a.matchday - b.matchday || new Date(a.utcDate).getTime() - new Date(b.utcDate).getTime());
  }, [matches, selectedTeam]);

  const finishedMatches = useMemo(
    () => clubMatches.filter((m) => m.status === 'FINISHED').reverse(),
    [clubMatches]
  );

  const scheduledMatches = useMemo(
    () => clubMatches.filter((m) => m.status !== 'FINISHED'),
    [clubMatches]
  );

  const renderMatchCard = (m: Match) => {
    const isFinished = m.status === 'FINISHED';
    const isHome = m.homeTeam.id === selectedTeam.id || m.homeTeam.name === selectedTeam.name;
    const ftHome = m.score.fullTime?.home;
    const ftAway = m.score.fullTime?.away;
    const htHome = m.score.halfTime?.home;
    const htAway = m.score.halfTime?.away;

    let resultBadge: 'W' | 'D' | 'L' | null = null;
    if (isFinished && ftHome != null && ftAway != null) {
      const gf = isHome ? ftHome : ftAway;
      const ga = isHome ? ftAway : ftHome;
      resultBadge = gf > ga ? 'W' : gf === ga ? 'D' : 'L';
    }

    const dateObj = new Date(m.utcDate);

    return (
      <Col key={m.id} md={6} xl={4}>
        <Card className="pp-card h-100">
          <Card.Body className="p-3 d-flex flex-column justify-content-between gap-3">
            <div className="d-flex align-items-center justify-content-between">
              <div className="d-flex align-items-center gap-2">
                <Badge bg="secondary">MD {m.matchday}</Badge>
                <span className="text-secondary small">
                  {dateObj.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                </span>
              </div>
              {resultBadge ? (
                <span className={`pp-form-pill pp-form-${resultBadge}`}>{resultBadge}</span>
              ) : (
                <Badge bg="dark" className="border border-info-subtle text-info">
                  Scheduled
                </Badge>
              )}
            </div>

            <div className="d-flex flex-column gap-2">
              <div className="d-flex align-items-center justify-content-between">
                <div className="d-flex align-items-center gap-2 text-truncate">
                  {m.homeTeam.crest && <img src={m.homeTeam.crest} alt="" className="pp-club-crest-sm" />}
                  <span
                    className={`text-truncate ${
                      m.homeTeam.id === selectedTeam.id ? 'fw-bold text-white' : 'text-light'
                    }`}
                  >
                    {m.homeTeam.shortName || m.homeTeam.name}
                  </span>
                </div>
                <span className="fs-5 fw-bold tabular-nums text-white ms-2">
                  {isFinished && ftHome != null ? ftHome : '—'}
                </span>
              </div>

              <div className="d-flex align-items-center justify-content-between">
                <div className="d-flex align-items-center gap-2 text-truncate">
                  {m.awayTeam.crest && <img src={m.awayTeam.crest} alt="" className="pp-club-crest-sm" />}
                  <span
                    className={`text-truncate ${
                      m.awayTeam.id === selectedTeam.id ? 'fw-bold text-white' : 'text-light'
                    }`}
                  >
                    {m.awayTeam.shortName || m.awayTeam.name}
                  </span>
                </div>
                <span className="fs-5 fw-bold tabular-nums text-white ms-2">
                  {isFinished && ftAway != null ? ftAway : '—'}
                </span>
              </div>
            </div>

            <div className="d-flex align-items-center justify-content-between border-top border-secondary-subtle pt-2 text-secondary small">
              <span>{isHome ? 'Home Fixture' : 'Away Fixture'}</span>
              {isFinished && htHome != null && htAway != null ? (
                <span className="tabular-nums">
                  HT {htHome}-{htAway}
                </span>
              ) : (
                <span>
                  {dateObj.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
                </span>
              )}
            </div>
          </Card.Body>
        </Card>
      </Col>
    );
  };

  return (
    <div className="d-flex flex-column gap-4">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
        <div className="d-flex align-items-center gap-2">
          <Calendar size={20} className="text-info" />
          <h4 className="mb-0 fw-bold pp-display-font">{selectedTeam.name} · Match Center</h4>
        </div>

        <ButtonGroup size="sm">
          <Button variant={filter === 'ALL' ? 'primary' : 'outline-secondary'} onClick={() => setFilter('ALL')}>
            All ({clubMatches.length})
          </Button>
          <Button
            variant={filter === 'FINISHED' ? 'primary' : 'outline-secondary'}
            onClick={() => setFilter('FINISHED')}
          >
            Played ({finishedMatches.length})
          </Button>
          <Button
            variant={filter === 'SCHEDULED' ? 'primary' : 'outline-secondary'}
            onClick={() => setFilter('SCHEDULED')}
          >
            Upcoming ({scheduledMatches.length})
          </Button>
        </ButtonGroup>
      </div>

      {(filter === 'ALL' || filter === 'SCHEDULED') && scheduledMatches.length > 0 && (
        <section className="d-flex flex-column gap-3">
          <div className="d-flex align-items-center gap-2 text-info fw-semibold small text-uppercase">
            <Clock size={15} />
            <span>Upcoming Fixtures</span>
          </div>
          <Row className="g-3">{scheduledMatches.map(renderMatchCard)}</Row>
        </section>
      )}

      {(filter === 'ALL' || filter === 'FINISHED') && finishedMatches.length > 0 && (
        <section className="d-flex flex-column gap-3">
          <div className="d-flex align-items-center gap-2 text-success fw-semibold small text-uppercase">
            <CheckCircle2 size={15} />
            <span>Completed Results</span>
          </div>
          <Row className="g-3">{finishedMatches.map(renderMatchCard)}</Row>
        </section>
      )}

      {clubMatches.length === 0 && (
        <Card className="pp-card">
          <Card.Body className="p-5 text-center text-secondary">
            No matches found for {selectedTeam.name} in this season.
          </Card.Body>
        </Card>
      )}
    </div>
  );
};
