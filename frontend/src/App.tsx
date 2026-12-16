import React, { useEffect, useMemo, useState } from 'react';
import { Alert, Button, Card, Col, Container, Row, Spinner } from 'react-bootstrap';
import { Activity, RefreshCw } from 'lucide-react';
import { fetchFootballData, fetchWrappedStats } from './lib/api';
import { getClubTheme, LEAGUES } from './lib/clubThemes';
import { computeClubWrapped } from './lib/wrappedEngine';
import { FootballResponse, LeagueCode, NavTab, WrappedStats } from './types/football';
import { AppNavbar } from './components/AppNavbar';
import { DashboardView } from './components/DashboardView';
import { MatchesView } from './components/MatchesView';
import { StandingsTable } from './components/StandingsTable';
import { CompareView } from './components/CompareView';
import { TopScorersView } from './components/TopScorersView';
import { HighlightsView } from './components/HighlightsView';
import { WrappedStoryModal } from './components/WrappedStoryModal';

export const App: React.FC = () => {
  const [season, setSeason] = useState<number>(2026);
  const [league, setLeague] = useState<LeagueCode>('BL1');
  const [selectedTeam, setSelectedTeam] = useState<string>('');
  const [activeTab, setActiveTab] = useState<NavTab>('overview');
  const [showWrapped, setShowWrapped] = useState<boolean>(false);

  const [footballData, setFootballData] = useState<FootballResponse | null>(null);
  const [wrappedStats, setWrappedStats] = useState<WrappedStats | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const loadCompetition = async (targetLeague: LeagueCode, targetSeason: number) => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchFootballData(targetLeague, targetSeason);
      setFootballData(data);

      const defaultClub =
        data.standings[0]?.team.name ??
        data.teams[0]?.name ??
        '';
      setSelectedTeam((prev) => {
        const exists = data.teams.some((t) => t.name === prev) || data.standings.some((s) => s.team.name === prev);
        return exists ? prev : defaultClub;
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach PitchPulse API.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCompetition(league, season);
  }, [league, season]);

  // Update dynamic club CSS theme variables
  useEffect(() => {
    if (!selectedTeam) return;
    const theme = getClubTheme(selectedTeam);
    const root = document.documentElement;
    root.style.setProperty('--club-primary', theme.primary);
    root.style.setProperty('--club-secondary', theme.secondary);
    root.style.setProperty('--club-glow', theme.glow);
  }, [selectedTeam]);

  // Fetch / compute club wrapped stats
  useEffect(() => {
    if (!footballData || !selectedTeam) return;
    let cancelled = false;

    const immediate = computeClubWrapped(footballData, selectedTeam);
    setWrappedStats(immediate);

    fetchWrappedStats(league, season, selectedTeam, footballData)
      .then((res) => {
        if (!cancelled) setWrappedStats(res);
      })
      .catch(() => {
        // Keep immediate client-side computation
      });

    return () => {
      cancelled = true;
    };
  }, [footballData, league, season, selectedTeam]);

  const teams = useMemo(() => {
    if (!footballData) return [];
    if (footballData.teams.length > 0) return footballData.teams;
    return footballData.standings.map((s) => s.team);
  }, [footballData]);

  const activeWrapped = useMemo(() => {
    if (wrappedStats) return wrappedStats;
    if (footballData && selectedTeam) return computeClubWrapped(footballData, selectedTeam);
    return null;
  }, [wrappedStats, footballData, selectedTeam]);

  return (
    <div className="d-flex flex-column min-vh-100">
      <AppNavbar
        season={season}
        onSeasonChange={setSeason}
        league={league}
        onLeagueChange={setLeague}
        teams={teams}
        selectedTeam={selectedTeam}
        onTeamChange={setSelectedTeam}
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onOpenWrapped={() => setShowWrapped(true)}
        disabled={loading && !footballData}
      />

      <main className="flex-grow-1 py-4">
        <Container fluid="xxl">
          {loading && !footballData && (
            <Card className="pp-card">
              <Card.Body className="p-5 text-center">
                <Spinner animation="border" variant="info" className="mb-3" />
                <h5 className="pp-display-font text-white">Loading PitchPulse Telemetry...</h5>
                <p className="text-secondary small mb-0">Syncing standings, fixtures, and club analytics.</p>
              </Card.Body>
            </Card>
          )}

          {error && (
            <Alert variant="danger" className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-4">
              <div>
                <strong>Data Sync Notice:</strong> {error}
              </div>
              <Button
                size="sm"
                variant="outline-light"
                className="d-inline-flex align-items-center gap-1"
                onClick={() => loadCompetition(league, season)}
              >
                <RefreshCw size={14} /> Retry
              </Button>
            </Alert>
          )}

          {footballData && activeWrapped && (
            <>
              {activeTab === 'overview' && (
                <DashboardView
                  wrapped={activeWrapped}
                  matches={footballData.matches}
                  onOpenWrapped={() => setShowWrapped(true)}
                  onViewAllMatches={() => setActiveTab('matches')}
                />
              )}

              {activeTab === 'matches' && (
                <MatchesView
                  matches={footballData.matches}
                  selectedTeam={activeWrapped.team}
                />
              )}

              {activeTab === 'standings' && (
                <StandingsTable
                  standings={footballData.standings}
                  league={footballData.league}
                  seasonLabel={footballData.seasonLabel}
                  selectedTeamName={activeWrapped.team.name}
                  onSelectTeam={(name) => {
                    setSelectedTeam(name);
                    setActiveTab('overview');
                  }}
                />
              )}

              {activeTab === 'compare' && (
                <CompareView
                  footballData={footballData}
                  primaryWrapped={activeWrapped}
                />
              )}

              {activeTab === 'scorers' && (
                <TopScorersView
                  scorers={footballData.scorers}
                  selectedTeamName={activeWrapped.team.name}
                  seasonLabel={footballData.seasonLabel}
                />
              )}

              {activeTab === 'highlights' && (
                <HighlightsView
                  teamName={activeWrapped.team.name}
                  season={season}
                  seasonLabel={footballData.seasonLabel}
                />
              )}

              <WrappedStoryModal
                show={showWrapped}
                onHide={() => setShowWrapped(false)}
                wrapped={activeWrapped}
              />
            </>
          )}
        </Container>
      </main>

      {/* Broadcast Footer */}
      <footer className="pp-footer py-4 mt-5">
        <Container fluid="xxl">
          <Row className="g-4 align-items-start justify-content-between">
            <Col md={4}>
              <div className="d-flex align-items-center gap-2 mb-2">
                <span className="pp-brand-mark" style={{ width: 28, height: 28 }}>
                  <Activity size={15} />
                </span>
                <span className="pp-display-font fw-bold text-white">PitchPulse</span>
              </div>
              <p className="text-secondary small mb-0">
                European Football Intelligence — real-time standings, tactical splits, head-to-head comparisons, and Season Wrapped analytics.
              </p>
            </Col>

            <Col xs={6} md={4}>
              <div className="fw-semibold text-white small text-uppercase mb-2">Competitions</div>
              <ul className="list-unstyled d-flex flex-wrap gap-2 mb-0">
                {LEAGUES.map((l) => (
                  <li key={l.code}>
                    <button
                      type="button"
                      className="btn btn-link btn-sm p-0 text-decoration-none text-secondary"
                      onClick={() => setLeague(l.code)}
                    >
                      {l.name}
                    </button>
                  </li>
                ))}
              </ul>
            </Col>

            <Col xs={6} md={4}>
              <div className="fw-semibold text-white small text-uppercase mb-2">Analytics Suite</div>
              <ul className="list-unstyled d-flex flex-wrap gap-3 mb-0 small">
                <li>
                  <button
                    type="button"
                    className="btn btn-link btn-sm p-0 text-decoration-none text-secondary"
                    onClick={() => setActiveTab('overview')}
                  >
                    Club Overview
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    className="btn btn-link btn-sm p-0 text-decoration-none text-secondary"
                    onClick={() => setActiveTab('standings')}
                  >
                    League Table
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    className="btn btn-link btn-sm p-0 text-decoration-none text-secondary"
                    onClick={() => setActiveTab('compare')}
                  >
                    Head-to-Head
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    className="btn btn-link btn-sm p-0 text-decoration-none text-secondary"
                    onClick={() => setShowWrapped(true)}
                  >
                    Season Wrapped
                  </button>
                </li>
              </ul>
            </Col>
          </Row>

          <div className="border-top border-secondary-subtle mt-4 pt-3 d-flex flex-wrap justify-content-between align-items-center text-secondary small">
            <span>© 2026 PitchPulse. All rights reserved.</span>
            <span>European Football Intelligence</span>
          </div>
        </Container>
      </footer>
    </div>
  );
};

export default App;
