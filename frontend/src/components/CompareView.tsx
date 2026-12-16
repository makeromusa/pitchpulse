import React, { useEffect, useMemo, useState } from 'react';
import { Badge, Card, Col, Form, ProgressBar, Row } from 'react-bootstrap';
import { GitCompareArrows, Swords } from 'lucide-react';
import { computeClubWrapped } from '../lib/wrappedEngine';
import { FootballResponse, WrappedStats } from '../types/football';

interface CompareViewProps {
  footballData: FootballResponse;
  primaryWrapped: WrappedStats;
}

export const CompareView: React.FC<CompareViewProps> = ({ footballData, primaryWrapped }) => {
  const rivalOptions = useMemo(
    () => footballData.teams.filter((t) => t.name !== primaryWrapped.team.name),
    [footballData.teams, primaryWrapped.team.name]
  );

  const [rivalName, setRivalName] = useState<string>(() => rivalOptions[0]?.name ?? '');

  useEffect(() => {
    if (!rivalOptions.some((t) => t.name === rivalName)) {
      setRivalName(rivalOptions[0]?.name ?? '');
    }
  }, [rivalOptions, rivalName]);

  const rivalWrapped = useMemo(() => {
    if (!rivalName) return null;
    return computeClubWrapped(footballData, rivalName);
  }, [footballData, rivalName]);

  const h2hMatches = useMemo(() => {
    if (!rivalWrapped) return [];
    const aId = primaryWrapped.team.id;
    const bId = rivalWrapped.team.id;
    return footballData.matches
      .filter(
        (m) =>
          (m.homeTeam.id === aId && m.awayTeam.id === bId) ||
          (m.homeTeam.id === bId && m.awayTeam.id === aId)
      )
      .sort((a, b) => a.matchday - b.matchday);
  }, [footballData.matches, primaryWrapped.team.id, rivalWrapped]);

  if (!rivalWrapped) {
    return (
      <Card className="pp-card">
        <Card.Body className="p-5 text-center text-secondary">
          Select a league with at least two clubs to compare head-to-head metrics.
        </Card.Body>
      </Card>
    );
  }

  const comparisons = [
    { label: 'League Points', a: primaryWrapped.points, b: rivalWrapped.points, unit: '' },
    { label: 'Points Per Game', a: primaryWrapped.ppg, b: rivalWrapped.ppg, unit: '' },
    { label: 'Goals Scored', a: primaryWrapped.goalsFor, b: rivalWrapped.goalsFor, unit: '' },
    { label: 'Goals Conceded (Lower Better)', a: primaryWrapped.goalsAgainst, b: rivalWrapped.goalsAgainst, unit: '' },
    { label: 'Win Rate', a: primaryWrapped.winRate, b: rivalWrapped.winRate, unit: '%' },
    { label: 'Clean Sheets', a: primaryWrapped.cleanSheets, b: rivalWrapped.cleanSheets, unit: '' },
  ];

  return (
    <div className="d-flex flex-column gap-4">
      <Card className="pp-card">
        <Card.Body className="p-4">
          <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
            <div className="d-flex align-items-center gap-2">
              <GitCompareArrows size={20} className="text-info" />
              <h4 className="mb-0 fw-bold pp-display-font">Head-to-Head & Club Comparison</h4>
            </div>

            <div className="d-flex align-items-center gap-2">
              <span className="text-secondary small fw-semibold">Compare vs:</span>
              <Form.Select
                size="sm"
                value={rivalName}
                onChange={(e) => setRivalName(e.target.value)}
                className="bg-dark border-secondary-subtle text-light fw-semibold"
                style={{ width: '230px' }}
              >
                {rivalOptions.map((t) => (
                  <option key={t.id || t.name} value={t.name}>
                    {t.name}
                  </option>
                ))}
              </Form.Select>
            </div>
          </div>

          {/* Club Headers */}
          <Row className="align-items-center g-3 mb-4">
            <Col xs={5} className="d-flex align-items-center gap-3">
              {primaryWrapped.team.crest && (
                <img src={primaryWrapped.team.crest} alt="" className="pp-club-crest-md" />
              )}
              <div className="text-truncate">
                <div className="fw-bold text-white text-truncate">{primaryWrapped.team.name}</div>
                <Badge bg="primary">Rank #{primaryWrapped.position}</Badge>
              </div>
            </Col>
            <Col xs={2} className="text-center">
              <span className="badge rounded-pill bg-secondary-subtle text-light px-3 py-2">VS</span>
            </Col>
            <Col xs={5} className="d-flex align-items-center justify-content-end gap-3 text-end">
              <div className="text-truncate">
                <div className="fw-bold text-white text-truncate">{rivalWrapped.team.name}</div>
                <Badge bg="secondary">Rank #{rivalWrapped.position}</Badge>
              </div>
              {rivalWrapped.team.crest && (
                <img src={rivalWrapped.team.crest} alt="" className="pp-club-crest-md" />
              )}
            </Col>
          </Row>

          {/* Dual Progress Bars */}
          <div className="d-flex flex-column gap-3">
            {comparisons.map((item) => {
              const total = item.a + item.b;
              const pctA = total > 0 ? Math.round((item.a / total) * 100) : 50;
              return (
                <div key={item.label} className="pp-card-elevated p-3">
                  <div className="d-flex justify-content-between align-items-center small fw-semibold mb-2">
                    <span className="tabular-nums text-info fs-6">
                      {item.a}
                      {item.unit}
                    </span>
                    <span className="text-secondary">{item.label}</span>
                    <span className="tabular-nums text-warning fs-6">
                      {item.b}
                      {item.unit}
                    </span>
                  </div>
                  <ProgressBar style={{ height: '9px' }} className="bg-dark">
                    <ProgressBar now={pctA} variant="info" />
                    <ProgressBar now={100 - pctA} variant="warning" />
                  </ProgressBar>
                </div>
              );
            })}
          </div>
        </Card.Body>
      </Card>

      {/* Season H2H Fixtures */}
      <Card className="pp-card">
        <Card.Body className="p-4">
          <div className="d-flex align-items-center gap-2 mb-3">
            <Swords size={18} className="text-warning" />
            <h5 className="mb-0 fw-bold pp-display-font">Season Head-to-Head Fixtures</h5>
          </div>

          {h2hMatches.length === 0 ? (
            <div className="text-secondary small">No direct fixtures found between these clubs this season.</div>
          ) : (
            <Row className="g-3">
              {h2hMatches.map((m) => {
                const finished = m.status === 'FINISHED';
                return (
                  <Col key={m.id} md={6}>
                    <div className="pp-card-elevated p-3 d-flex align-items-center justify-content-between gap-2">
                      <div>
                        <Badge bg="secondary" className="me-2">
                          MD {m.matchday}
                        </Badge>
                        <span className="small text-secondary">
                          {new Date(m.utcDate).toLocaleDateString()}
                        </span>
                        <div className="fw-semibold text-white mt-1">
                          {m.homeTeam.shortName || m.homeTeam.name} vs {m.awayTeam.shortName || m.awayTeam.name}
                        </div>
                      </div>
                      <div className="fs-4 fw-bold tabular-nums text-white">
                        {finished && m.score.fullTime?.home != null
                          ? `${m.score.fullTime.home} - ${m.score.fullTime.away}`
                          : 'Upcoming'}
                      </div>
                    </div>
                  </Col>
                );
              })}
            </Row>
          )}
        </Card.Body>
      </Card>
    </div>
  );
};
