import React from 'react';
import { Card, Table } from 'react-bootstrap';
import { Table2 } from 'lucide-react';
import { getLeagueConfig } from '../lib/clubThemes';
import { StandingRow } from '../types/football';

interface StandingsTableProps {
  standings: StandingRow[];
  league: string;
  seasonLabel: string;
  selectedTeamName: string;
  onSelectTeam: (teamName: string) => void;
}

export const StandingsTable: React.FC<StandingsTableProps> = ({
  standings,
  league,
  seasonLabel,
  selectedTeamName,
  onSelectTeam,
}) => {
  const cfg = getLeagueConfig(league);
  const totalTeams = standings.length;

  const getZoneClass = (pos: number) => {
    if (pos <= cfg.uclSpots) return 'pp-zone-ucl';
    if (pos <= cfg.uclSpots + cfg.uelSpots) return 'pp-zone-uel';
    if (totalTeams > 0 && pos > totalTeams - cfg.relegationSpots) return 'pp-zone-rel';
    return 'pp-zone-mid';
  };

  return (
    <Card className="pp-card">
      <Card.Body className="p-4">
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-3">
          <div className="d-flex align-items-center gap-2">
            <Table2 size={20} className="text-info" />
            <h4 className="mb-0 fw-bold pp-display-font">
              {cfg.name} Standings · {seasonLabel}
            </h4>
          </div>

          <div className="d-flex flex-wrap align-items-center gap-3 small text-secondary">
            <span className="d-inline-flex align-items-center gap-1">
              <span className="pp-zone-badge pp-zone-ucl" style={{ width: 14, height: 14, fontSize: 0 }} />
              Champions League
            </span>
            <span className="d-inline-flex align-items-center gap-1">
              <span className="pp-zone-badge pp-zone-uel" style={{ width: 14, height: 14, fontSize: 0 }} />
              Europa / Conference
            </span>
            <span className="d-inline-flex align-items-center gap-1">
              <span className="pp-zone-badge pp-zone-rel" style={{ width: 14, height: 14, fontSize: 0 }} />
              Relegation Zone
            </span>
          </div>
        </div>

        <Table responsive hover variant="dark" className="align-middle mb-0">
          <thead>
            <tr className="text-secondary small text-uppercase">
              <th style={{ width: '52px' }}>#</th>
              <th>Club</th>
              <th className="text-center">MP</th>
              <th className="text-center">W</th>
              <th className="text-center">D</th>
              <th className="text-center">L</th>
              <th className="text-center d-none d-md-table-cell">GF</th>
              <th className="text-center d-none d-md-table-cell">GA</th>
              <th className="text-center">GD</th>
              <th className="text-center">PTS</th>
              <th className="d-none d-lg-table-cell">Form</th>
            </tr>
          </thead>
          <tbody>
            {standings.map((row) => {
              const isSelected = row.team.name === selectedTeamName;
              const formTokens = (row.form ?? '')
                .split(',')
                .map((s) => s.trim())
                .filter((s) => s === 'W' || s === 'D' || s === 'L')
                .slice(-5);

              return (
                <tr
                  key={row.team.id || row.team.name}
                  className={isSelected ? 'pp-table-row-selected' : ''}
                  style={{ cursor: 'pointer' }}
                  onClick={() => onSelectTeam(row.team.name)}
                >
                  <td>
                    <span className={`pp-zone-badge tabular-nums ${getZoneClass(row.position)}`}>
                      {row.position}
                    </span>
                  </td>
                  <td>
                    <div className="d-flex align-items-center gap-2">
                      {row.team.crest && (
                        <img
                          src={row.team.crest}
                          alt=""
                          className="pp-club-crest-sm"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                          }}
                        />
                      )}
                      <span className={isSelected ? 'fw-bold text-white' : 'fw-medium text-light'}>
                        {row.team.name}
                      </span>
                    </div>
                  </td>
                  <td className="text-center tabular-nums">{row.playedGames}</td>
                  <td className="text-center tabular-nums text-success">{row.won}</td>
                  <td className="text-center tabular-nums text-warning">{row.draw}</td>
                  <td className="text-center tabular-nums text-danger">{row.lost}</td>
                  <td className="text-center tabular-nums d-none d-md-table-cell">{row.goalsFor}</td>
                  <td className="text-center tabular-nums d-none d-md-table-cell">{row.goalsAgainst}</td>
                  <td
                    className={`text-center tabular-nums fw-semibold ${
                      row.goalDifference > 0
                        ? 'text-success'
                        : row.goalDifference < 0
                        ? 'text-danger'
                        : 'text-secondary'
                    }`}
                  >
                    {row.goalDifference > 0 ? `+${row.goalDifference}` : row.goalDifference}
                  </td>
                  <td className="text-center tabular-nums fw-bold text-white fs-6">{row.points}</td>
                  <td className="d-none d-lg-table-cell">
                    <div className="d-flex gap-1">
                      {formTokens.length > 0 ? (
                        formTokens.map((f, i) => (
                          <span key={i} className={`pp-form-pill pp-form-${f}`}>
                            {f}
                          </span>
                        ))
                      ) : (
                        <span className="text-secondary small">—</span>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </Table>
      </Card.Body>
    </Card>
  );
};
