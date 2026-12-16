import React, { useMemo } from 'react';
import { Badge, Button, Card, Col, Row } from 'react-bootstrap';
import {
  CalendarClock,
  Flame,
  Goal,
  Shield,
  Sparkles,
  Swords,
  Target,
  Trophy,
} from 'lucide-react';
import { getLeagueConfig } from '../lib/clubThemes';
import { Match, WrappedStats } from '../types/football';
import { SeasonCharts } from './SeasonCharts';

interface DashboardViewProps {
  wrapped: WrappedStats;
  matches: Match[];
  onOpenWrapped: () => void;
  onViewAllMatches: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  wrapped,
  matches,
  onOpenWrapped,
  onViewAllMatches,
}) => {
  const leagueCfg = getLeagueConfig(wrapped.league);

  const upcomingFixtures = useMemo(() => {
    return matches
      .filter(
        (m) =>
          m.status !== 'FINISHED' &&
          (m.homeTeam.id === wrapped.team.id ||
            m.awayTeam.id === wrapped.team.id ||
            m.homeTeam.name === wrapped.team.name ||
            m.awayTeam.name === wrapped.team.name)
      )
      .sort((a, b) => new Date(a.utcDate).getTime() - new Date(b.utcDate).getTime())
      .slice(0, 4);
  }, [matches, wrapped.team]);

  const kpis = [
    {
      label: 'Total Points',
      value: String(wrapped.points),
      sub: `${wrapped.won}W · ${wrapped.draw}D · ${wrapped.lost}L`,
      icon: <Trophy size={18} className="text-warning" />,
    },
    {
      label: 'Points Per Game',
      value: wrapped.ppg.toFixed(2),
      sub: `${wrapped.playedGames} of ${wrapped.totalSeasonMatches} played`,
      icon: <Target size={18} className="text-info" />,
    },
    {
      label: 'Goal Difference',
      value: wrapped.goalDifference > 0 ? `+${wrapped.goalDifference}` : String(wrapped.goalDifference),
      sub: `${wrapped.goalsFor} GF · ${wrapped.goalsAgainst} GA`,
      icon: <Goal size={18} className="text-success" />,
    },
    {
      label: 'Win Rate',
      value: `${wrapped.winRate}%`,
      sub: `Best win streak: ${wrapped.longestWinStreak}`,
      icon: <Flame size={18} className="text-danger" />,
    },
    {
      label: 'Projected Finish',
      value: `${wrapped.projectedPoints} pts`,
      sub: `${wrapped.archetype.title}`,
      icon: <Sparkles size={18} className="text-primary" />,
    },
    {
      label: 'Club Golden Boot',
      value: wrapped.topScorer ? `${wrapped.topScorer.goals} goals` : '—',
      sub: wrapped.topScorer ? wrapped.topScorer.player.name : 'No scorer data',
      icon: <Swords size={18} className="text-warning" />,
    },
  ];

  return (
    <div className="d-flex flex-column gap-4">
      {/* Club Hero Card */}
      <Card className="pp-hero-card">
        <Card.Body className="p-4 p-lg-5">
          <Row className="align-items-center g-4">
            <Col lg={8}>
              <div className="d-flex flex-wrap align-items-center gap-3 gap-md-4">
                {wrapped.team.crest && (
                  <img
                    src={wrapped.team.crest}
                    alt={wrapped.team.name}
                    className="pp-hero-crest"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                )}
                <div>
                  <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
                    <Badge bg="dark" className="border border-secondary-subtle px-2 py-1">
                      {leagueCfg.name} · {wrapped.seasonLabel}
                    </Badge>
                    <Badge bg="primary" className="px-2 py-1">
                      Rank #{wrapped.position}
                    </Badge>
                    <Badge bg="dark" className="border border-info-subtle text-info px-2 py-1 d-inline-flex align-items-center gap-1">
                      <Swords size={12} /> Attack #{wrapped.attackRank}
                    </Badge>
                    <Badge bg="dark" className="border border-success-subtle text-success px-2 py-1 d-inline-flex align-items-center gap-1">
                      <Shield size={12} /> Defense #{wrapped.defenseRank}
                    </Badge>
                  </div>

                  <h1 className="pp-display-font fw-bold text-white mb-2 display-6">{wrapped.team.name}</h1>

                  <div className="d-flex flex-wrap align-items-center gap-3">
                    <span className="badge rounded-pill bg-secondary-subtle text-light px-3 py-2 d-inline-flex align-items-center gap-1">
                      <Flame size={14} className="text-warning" />
                      Streak: <strong className="ms-1">{wrapped.currentStreak}</strong>
                    </span>

                    <div className="d-flex align-items-center gap-1">
                      <span className="text-secondary small me-1">Last 5:</span>
                      {wrapped.last5Form.length > 0 ? (
                        wrapped.last5Form.map((res, idx) => (
                          <span key={idx} className={`pp-form-pill pp-form-${res}`}>
                            {res}
                          </span>
                        ))
                      ) : (
                        <span className="text-secondary small">—</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </Col>

            <Col lg={4} className="text-lg-end">
              <div className="pp-card-elevated p-3 d-inline-flex flex-column align-items-lg-end text-start text-lg-end w-100">
                <span className="text-uppercase text-info fw-bold" style={{ fontSize: '0.7rem', letterSpacing: '0.08em' }}>
                  {wrapped.archetype.badge}
                </span>
                <div className="fw-bold text-white fs-5">{wrapped.archetype.title}</div>
                <p className="text-secondary small mb-3">{wrapped.archetype.tagline}</p>
                <Button
                  size="sm"
                  className="pp-wrapped-btn d-inline-flex align-items-center gap-2 align-self-start align-self-lg-end"
                  onClick={onOpenWrapped}
                >
                  <Sparkles size={15} />
                  Launch Season Wrapped
                </Button>
              </div>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* 6 KPI Cards */}
      <Row className="g-3">
        {kpis.map((kpi) => (
          <Col key={kpi.label} xs={6} md={4} xl={2}>
            <Card className="pp-card h-100">
              <Card.Body className="p-3 d-flex flex-column justify-content-between gap-2">
                <div className="d-flex align-items-center justify-content-between">
                  <span className="text-secondary small fw-semibold">{kpi.label}</span>
                  {kpi.icon}
                </div>
                <div className="fs-4 fw-bold text-white tabular-nums pp-display-font">{kpi.value}</div>
                <div className="text-secondary text-truncate" style={{ fontSize: '0.76rem' }}>
                  {kpi.sub}
                </div>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>

      {/* Trajectory & DNA Charts */}
      <SeasonCharts wrapped={wrapped} />

      {/* Next Fixtures */}
      <Card className="pp-card">
        <Card.Body className="p-4">
          <div className="d-flex align-items-center justify-content-between mb-3">
            <div className="d-flex align-items-center gap-2">
              <CalendarClock size={18} className="text-info" />
              <h5 className="mb-0 fw-bold pp-display-font">Next Fixtures</h5>
            </div>
            <Button variant="outline-secondary" size="sm" onClick={onViewAllMatches}>
              Full Match Center
            </Button>
          </div>

          {upcomingFixtures.length === 0 ? (
            <div className="text-secondary small py-3">
              No upcoming scheduled fixtures remaining in {wrapped.seasonLabel}.
            </div>
          ) : (
            <Row className="g-3">
              {upcomingFixtures.map((m) => {
                const kickoff = new Date(m.utcDate);
                return (
                  <Col key={m.id} md={6} xl={3}>
                    <div className="pp-card-elevated p-3 h-100 d-flex flex-column justify-content-between gap-2">
                      <div className="d-flex justify-content-between align-items-center">
                        <Badge bg="secondary">MD {m.matchday}</Badge>
                        <span className="text-secondary" style={{ fontSize: '0.75rem' }}>
                          {kickoff.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                        </span>
                      </div>
                      <div className="d-flex flex-column gap-2 my-1">
                        <div className="d-flex align-items-center gap-2">
                          {m.homeTeam.crest && (
                            <img src={m.homeTeam.crest} alt="" className="pp-club-crest-sm" />
                          )}
                          <span className="small fw-semibold text-white text-truncate">
                            {m.homeTeam.shortName || m.homeTeam.name}
                          </span>
                        </div>
                        <div className="d-flex align-items-center gap-2">
                          {m.awayTeam.crest && (
                            <img src={m.awayTeam.crest} alt="" className="pp-club-crest-sm" />
                          )}
                          <span className="small fw-semibold text-white text-truncate">
                            {m.awayTeam.shortName || m.awayTeam.name}
                          </span>
                        </div>
                      </div>
                      <div className="text-secondary" style={{ fontSize: '0.72rem' }}>
                        {kickoff.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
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
