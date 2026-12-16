import React from 'react';
import { Badge, Card, Col, Row } from 'react-bootstrap';
import { Award } from 'lucide-react';
import { Scorer } from '../types/football';

interface TopScorersViewProps {
  scorers: Scorer[];
  selectedTeamName: string;
  seasonLabel: string;
}

export const TopScorersView: React.FC<TopScorersViewProps> = ({
  scorers,
  selectedTeamName,
  seasonLabel,
}) => {
  return (
    <div className="d-flex flex-column gap-4">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2">
        <div className="d-flex align-items-center gap-2">
          <Award size={20} className="text-warning" />
          <h4 className="mb-0 fw-bold pp-display-font">Golden Boot Leaderboard · {seasonLabel}</h4>
        </div>
        <span className="text-secondary small">Top goal contributors across the competition</span>
      </div>

      {scorers.length === 0 ? (
        <Card className="pp-card">
          <Card.Body className="p-5 text-center text-secondary">
            No scorer statistics available for this season yet.
          </Card.Body>
        </Card>
      ) : (
        <Row className="g-3">
          {scorers.map((item, index) => {
            const isSelectedClub = item.team.name === selectedTeamName;
            const assists = item.assists ?? 0;
            const rank = index + 1;

            return (
              <Col key={`${item.player.id}-${item.team.id}`} md={6} xl={4}>
                <Card
                  className={`pp-card h-100 ${
                    isSelectedClub ? 'border-primary' : ''
                  }`}
                >
                  <Card.Body className="p-3 d-flex align-items-center justify-content-between gap-3">
                    <div className="d-flex align-items-center gap-3 overflow-hidden">
                      <div
                        className={`pp-zone-badge flex-shrink-0 ${
                          rank === 1
                            ? 'bg-warning text-dark border-warning'
                            : rank <= 3
                            ? 'pp-zone-ucl'
                            : 'pp-zone-mid'
                        }`}
                      >
                        {rank}
                      </div>

                      <div className="overflow-hidden">
                        <div className="fw-bold text-white text-truncate">
                          {item.player.name}
                        </div>
                        <div className="d-flex align-items-center gap-2 mt-1">
                          {item.team.crest && (
                            <img
                              src={item.team.crest}
                              alt=""
                              className="pp-club-crest-sm"
                              onError={(e) => {
                                e.currentTarget.style.display = 'none';
                              }}
                            />
                          )}
                          <span className="text-secondary small text-truncate">
                            {item.team.shortName || item.team.name}
                          </span>
                          {isSelectedClub && (
                            <Badge bg="primary" pill style={{ fontSize: '0.65rem' }}>
                              Selected Club
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="text-end flex-shrink-0">
                      <div className="fs-4 fw-bold text-white tabular-nums lh-1">
                        {item.goals}
                      </div>
                      <div className="text-secondary" style={{ fontSize: '0.72rem' }}>
                        {assists} {assists === 1 ? 'assist' : 'assists'}
                      </div>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            );
          })}
        </Row>
      )}
    </div>
  );
};
