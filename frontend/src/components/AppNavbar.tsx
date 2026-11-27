import React, { useMemo, useState } from 'react';
import { Button, Container, Dropdown, Form, Nav, Navbar } from 'react-bootstrap';
import {
  Activity,
  Award,
  BarChart3,
  Calendar,
  Film,
  GitCompareArrows,
  Search,
  Sparkles,
  Table2,
} from 'lucide-react';
import { LEAGUES, SEASONS } from '../lib/clubThemes';
import { LeagueCode, NavTab, Team } from '../types/football';

interface AppNavbarProps {
  season: number;
  onSeasonChange: (season: number) => void;
  league: LeagueCode;
  onLeagueChange: (league: LeagueCode) => void;
  teams: Team[];
  selectedTeam: string;
  onTeamChange: (teamName: string) => void;
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  onOpenWrapped: () => void;
  disabled?: boolean;
}

const NAV_ITEMS: Array<{ id: NavTab; label: string; icon: React.ReactNode }> = [
  { id: 'overview', label: 'Club Overview', icon: <BarChart3 size={15} /> },
  { id: 'matches', label: 'Match Center', icon: <Calendar size={15} /> },
  { id: 'standings', label: 'League Table', icon: <Table2 size={15} /> },
  { id: 'compare', label: 'Head-to-Head', icon: <GitCompareArrows size={15} /> },
  { id: 'scorers', label: 'Top Scorers', icon: <Award size={15} /> },
  { id: 'highlights', label: 'Highlights', icon: <Film size={15} /> },
];

export const AppNavbar: React.FC<AppNavbarProps> = ({
  season,
  onSeasonChange,
  league,
  onLeagueChange,
  teams,
  selectedTeam,
  onTeamChange,
  activeTab,
  onTabChange,
  onOpenWrapped,
  disabled = false,
}) => {
  const [clubQuery, setClubQuery] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const currentTeamObj = useMemo(
    () => teams.find((t) => t.name === selectedTeam) ?? teams[0],
    [teams, selectedTeam]
  );

  const filteredTeams = useMemo(() => {
    const q = clubQuery.trim().toLowerCase();
    if (!q) return teams;
    return teams.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        (t.shortName && t.shortName.toLowerCase().includes(q)) ||
        (t.tla && t.tla.toLowerCase().includes(q))
    );
  }, [teams, clubQuery]);

  return (
    <Navbar expand="lg" sticky="top" className="pp-navbar py-2">
      <Container fluid="xxl" className="d-flex flex-column gap-2">
        <div className="d-flex w-100 flex-wrap align-items-center justify-content-between gap-2">
          {/* Brand */}
          <Navbar.Brand
            href="#overview"
            onClick={(e) => {
              e.preventDefault();
              onTabChange('overview');
            }}
            className="d-flex align-items-center gap-2 text-decoration-none me-2"
          >
            <span className="pp-brand-mark">
              <Activity size={19} strokeWidth={2.5} />
            </span>
            <div className="d-flex flex-column lh-1">
              <span className="pp-display-font fw-bold fs-5 text-white">PitchPulse</span>
              <span className="text-secondary" style={{ fontSize: '0.68rem', letterSpacing: '0.06em' }}>
                EUROPEAN FOOTBALL INTELLIGENCE
              </span>
            </div>
          </Navbar.Brand>

          {/* Controls */}
          <div className="d-flex flex-wrap align-items-center gap-2">
            {/* Season Selector */}
            <Form.Select
              size="sm"
              aria-label="Season selector"
              value={season}
              disabled={disabled}
              onChange={(e) => onSeasonChange(Number(e.target.value))}
              className="bg-dark border-secondary-subtle text-light fw-semibold"
              style={{ width: '112px' }}
            >
              {SEASONS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </Form.Select>

            {/* League Selector */}
            <Form.Select
              size="sm"
              aria-label="League selector"
              value={league}
              disabled={disabled}
              onChange={(e) => onLeagueChange(e.target.value as LeagueCode)}
              className="bg-dark border-secondary-subtle text-light fw-semibold"
              style={{ width: '155px' }}
            >
              {LEAGUES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.name}
                </option>
              ))}
            </Form.Select>

            {/* Searchable Club Dropdown */}
            <Dropdown show={dropdownOpen} onToggle={(isOpen) => setDropdownOpen(isOpen)}>
              <Dropdown.Toggle
                size="sm"
                variant="dark"
                disabled={disabled || teams.length === 0}
                className="border border-secondary-subtle d-inline-flex align-items-center gap-2 px-3 fw-semibold"
                style={{ maxWidth: '220px' }}
              >
                {currentTeamObj?.crest && (
                  <img
                    src={currentTeamObj.crest}
                    alt=""
                    className="pp-club-crest-sm"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                )}
                <span className="text-truncate">
                  {currentTeamObj?.shortName || currentTeamObj?.name || 'Select Club'}
                </span>
              </Dropdown.Toggle>

              <Dropdown.Menu className="pp-club-dropdown-menu p-2 dropdown-menu-end">
                <div className="position-relative mb-2">
                  <Search
                    size={14}
                    className="position-absolute top-50 translate-middle-y text-secondary"
                    style={{ left: '10px' }}
                  />
                  <Form.Control
                    size="sm"
                    type="search"
                    placeholder="Search club..."
                    value={clubQuery}
                    onChange={(e) => setClubQuery(e.target.value)}
                    className="bg-dark border-secondary-subtle text-light ps-4"
                    autoFocus
                  />
                </div>
                <div className="d-flex flex-column gap-1">
                  {filteredTeams.length === 0 ? (
                    <div className="text-secondary small text-center py-2">No clubs matched</div>
                  ) : (
                    filteredTeams.map((team) => {
                      const isActive = team.name === selectedTeam;
                      return (
                        <button
                          key={team.id || team.name}
                          type="button"
                          className={`btn btn-link text-decoration-none text-start pp-club-dropdown-item ${
                            isActive ? 'active' : ''
                          }`}
                          onClick={() => {
                            onTeamChange(team.name);
                            setDropdownOpen(false);
                            setClubQuery('');
                          }}
                        >
                          {team.crest && (
                            <img
                              src={team.crest}
                              alt=""
                              className="pp-club-crest-sm flex-shrink-0"
                              onError={(e) => {
                                e.currentTarget.style.display = 'none';
                              }}
                            />
                          )}
                          <span className="text-truncate flex-grow-1">{team.name}</span>
                          {team.tla && (
                            <span className="badge bg-secondary-subtle text-secondary-emphasis">
                              {team.tla}
                            </span>
                          )}
                        </button>
                      );
                    })
                  )}
                </div>
              </Dropdown.Menu>
            </Dropdown>

            {/* Season Wrapped Button */}
            <Button
              size="sm"
              className="pp-wrapped-btn d-inline-flex align-items-center gap-1"
              onClick={onOpenWrapped}
              disabled={disabled || !selectedTeam}
            >
              <Sparkles size={15} />
              <span>Season Wrapped</span>
            </Button>
          </div>
        </div>

        {/* Navigation Pills */}
        <Nav
          variant="pills"
          className="pp-nav-pills w-100 flex-nowrap overflow-auto pb-1 gap-1"
          activeKey={activeTab}
          onSelect={(key) => {
            if (key) onTabChange(key as NavTab);
          }}
        >
          {NAV_ITEMS.map((item) => (
            <Nav.Item key={item.id}>
              <Nav.Link eventKey={item.id}>
                {item.icon}
                <span>{item.label}</span>
              </Nav.Link>
            </Nav.Item>
          ))}
        </Nav>
      </Container>
    </Navbar>
  );
};
