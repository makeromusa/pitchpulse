import React, { useMemo, useState } from 'react';
import { Badge, Button, ButtonGroup, Card, Col, ProgressBar, Row } from 'react-bootstrap';
import { TrendingUp, Zap } from 'lucide-react';
import { TimelinePoint, WrappedStats } from '../types/football';

interface SeasonChartsProps {
  wrapped: WrappedStats;
}

type ChartMetric = 'points' | 'gd';

export const SeasonCharts: React.FC<SeasonChartsProps> = ({ wrapped }) => {
  const [metric, setMetric] = useState<ChartMetric>('points');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const timeline = wrapped.timeline;
  const activeIdx = hoveredIdx !== null && timeline[hoveredIdx] ? hoveredIdx : timeline.length - 1;
  const activePoint: TimelinePoint | undefined = timeline[activeIdx];

  const chartGeometry = useMemo(() => {
    const width = 760;
    const height = 220;
    const padX = 28;
    const padY = 24;

    if (timeline.length === 0) {
      return { width, height, points: [], pathD: '', areaD: '', zeroY: height - padY };
    }

    const values = timeline.map((t) => (metric === 'points' ? t.cumulativePoints : t.cumulativeGoalDiff));
    const minVal = metric === 'points' ? 0 : Math.min(0, ...values);
    const maxVal = Math.max(metric === 'points' ? 3 : 1, ...values);
    const span = Math.max(1, maxVal - minVal);

    const innerW = width - padX * 2;
    const innerH = height - padY * 2;

    const coords = timeline.map((t, idx) => {
      const val = metric === 'points' ? t.cumulativePoints : t.cumulativeGoalDiff;
      const x = timeline.length === 1 ? width / 2 : padX + (idx / (timeline.length - 1)) * innerW;
      const y = padY + ((maxVal - val) / span) * innerH;
      return { x, y, val, point: t };
    });

    const pathD = coords.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(' ');
    const zeroY = padY + ((maxVal - 0) / span) * innerH;
    const baselineY = metric === 'points' ? height - padY : Math.min(height - padY, Math.max(padY, zeroY));
    const areaD =
      coords.length > 0
        ? `${pathD} L ${coords[coords.length - 1].x.toFixed(1)} ${baselineY.toFixed(1)} L ${coords[0].x.toFixed(
            1
          )} ${baselineY.toFixed(1)} Z`
        : '';

    return { width, height, points: coords, pathD, areaD, zeroY: baselineY };
  }, [timeline, metric]);

  const total1H = wrapped.firstHalfGoalsFor + wrapped.firstHalfGoalsAgainst;
  const total2H = wrapped.secondHalfGoalsFor + wrapped.secondHalfGoalsAgainst;
  const fhPct = total1H > 0 ? Math.round((wrapped.firstHalfGoalsFor / total1H) * 100) : 50;
  const shPct = total2H > 0 ? Math.round((wrapped.secondHalfGoalsFor / total2H) * 100) : 50;

  return (
    <Row className="g-4">
      {/* Interactive SVG Season Trajectory */}
      <Col lg={8}>
        <Card className="pp-card h-100">
          <Card.Body className="p-4">
            <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
              <div className="d-flex align-items-center gap-2">
                <TrendingUp size={18} className="text-info" />
                <h5 className="mb-0 fw-bold pp-display-font">Season Trajectory</h5>
              </div>
              <ButtonGroup size="sm">
                <Button
                  variant={metric === 'points' ? 'primary' : 'outline-secondary'}
                  onClick={() => setMetric('points')}
                >
                  Cumulative Pts
                </Button>
                <Button
                  variant={metric === 'gd' ? 'primary' : 'outline-secondary'}
                  onClick={() => setMetric('gd')}
                >
                  Goal Diff
                </Button>
              </ButtonGroup>
            </div>

            {/* Tooltip Bar */}
            <div className="pp-card-elevated px-3 py-2 mb-3 d-flex flex-wrap align-items-center justify-content-between gap-2 small">
              {activePoint ? (
                <>
                  <div className="d-flex align-items-center gap-2">
                    <Badge bg="secondary">MD {activePoint.matchday}</Badge>
                    <span className="fw-semibold text-white">
                      {activePoint.isHome ? 'vs' : '@'} {activePoint.opponent}
                    </span>
                    <span className={`pp-form-pill pp-form-${activePoint.result}`}>{activePoint.result}</span>
                    <span className="text-secondary tabular-nums">
                      ({activePoint.goalsFor}-{activePoint.goalsAgainst})
                    </span>
                  </div>
                  <div className="d-flex align-items-center gap-3 tabular-nums">
                    <span className="text-secondary">
                      Pts: <strong className="text-white">{activePoint.cumulativePoints}</strong>
                    </span>
                    <span className="text-secondary">
                      GD:{' '}
                      <strong className={activePoint.cumulativeGoalDiff >= 0 ? 'text-success' : 'text-danger'}>
                        {activePoint.cumulativeGoalDiff > 0
                          ? `+${activePoint.cumulativeGoalDiff}`
                          : activePoint.cumulativeGoalDiff}
                      </strong>
                    </span>
                  </div>
                </>
              ) : (
                <span className="text-secondary">No finished matchdays available yet.</span>
              )}
            </div>

            {/* SVG Chart */}
            {timeline.length > 0 ? (
              <div className="w-100 overflow-hidden">
                <svg
                  viewBox={`0 0 ${chartGeometry.width} ${chartGeometry.height}`}
                  className="w-100"
                  style={{ height: '220px', overflow: 'visible' }}
                  onMouseLeave={() => setHoveredIdx(null)}
                >
                  <defs>
                    <linearGradient id="ppChartGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--club-primary)" stopOpacity="0.42" />
                      <stop offset="100%" stopColor="var(--club-primary)" stopOpacity="0.02" />
                    </linearGradient>
                  </defs>

                  {/* Baseline */}
                  <line
                    x1="28"
                    y1={chartGeometry.zeroY}
                    x2={chartGeometry.width - 28}
                    y2={chartGeometry.zeroY}
                    stroke="rgba(255,255,255,0.12)"
                    strokeDasharray="4 4"
                  />

                  {/* Area & Line */}
                  {chartGeometry.areaD && <path d={chartGeometry.areaD} fill="url(#ppChartGrad)" />}
                  {chartGeometry.pathD && (
                    <path
                      d={chartGeometry.pathD}
                      fill="none"
                      stroke="var(--club-primary)"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  )}

                  {/* Interactive Matchday Nodes */}
                  {chartGeometry.points.map((pt, idx) => {
                    const isHovered = idx === activeIdx;
                    const fill =
                      pt.point.result === 'W' ? '#34d399' : pt.point.result === 'D' ? '#fbbf24' : '#fb7185';
                    return (
                      <g
                        key={pt.point.matchday}
                        style={{ cursor: 'pointer' }}
                        onMouseEnter={() => setHoveredIdx(idx)}
                      >
                        <circle cx={pt.x} cy={pt.y} r={14} fill="transparent" />
                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r={isHovered ? 6 : 3.8}
                          fill={fill}
                          stroke="#070a10"
                          strokeWidth="2"
                        />
                      </g>
                    );
                  })}
                </svg>
              </div>
            ) : (
              <div className="text-center text-secondary py-5">Matchday trajectory will appear once matches finish.</div>
            )}

            {/* MD1..MDN Strip */}
            {timeline.length > 0 && (
              <div className="d-flex gap-1 overflow-auto pt-2 mt-2">
                {timeline.map((t, idx) => (
                  <div
                    key={t.matchday}
                    className={`pp-md-chip ${idx === activeIdx ? 'active' : ''}`}
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onClick={() => setHoveredIdx(idx)}
                  >
                    <div className="text-secondary" style={{ fontSize: '0.62rem' }}>
                      MD{t.matchday}
                    </div>
                    <div
                      className={
                        t.result === 'W' ? 'text-success' : t.result === 'D' ? 'text-warning' : 'text-danger'
                      }
                    >
                      {t.result}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card.Body>
        </Card>
      </Col>

      {/* Half-by-Half DNA */}
      <Col lg={4}>
        <Card className="pp-card h-100">
          <Card.Body className="p-4 d-flex flex-column justify-content-between gap-3">
            <div>
              <div className="d-flex align-items-center gap-2 mb-1">
                <Zap size={18} className="text-warning" />
                <h5 className="mb-0 fw-bold pp-display-font">Half-by-Half DNA</h5>
              </div>
              <p className="text-secondary small mb-4">
                Goal differential & game-state control across both halves.
              </p>

              {/* 1st Half */}
              <div className="mb-4">
                <div className="d-flex justify-content-between small fw-semibold mb-1">
                  <span>1st Half Split</span>
                  <span className="tabular-nums text-light">
                    {wrapped.firstHalfGoalsFor} GF / {wrapped.firstHalfGoalsAgainst} GA
                  </span>
                </div>
                <ProgressBar style={{ height: '10px' }} className="bg-dark">
                  <ProgressBar now={fhPct} variant="info" />
                  <ProgressBar now={100 - fhPct} variant="danger" />
                </ProgressBar>
              </div>

              {/* 2nd Half */}
              <div className="mb-4">
                <div className="d-flex justify-content-between small fw-semibold mb-1">
                  <span>2nd Half Split</span>
                  <span className="tabular-nums text-light">
                    {wrapped.secondHalfGoalsFor} GF / {wrapped.secondHalfGoalsAgainst} GA
                  </span>
                </div>
                <ProgressBar style={{ height: '10px' }} className="bg-dark">
                  <ProgressBar now={shPct} variant="success" />
                  <ProgressBar now={100 - shPct} variant="danger" />
                </ProgressBar>
              </div>
            </div>

            <div className="row g-2">
              <div className="col-6">
                <div className="pp-card-elevated p-3 text-center">
                  <div className="text-secondary small">Comeback Wins</div>
                  <div className="fs-4 fw-bold text-success tabular-nums">{wrapped.comebackWins}</div>
                </div>
              </div>
              <div className="col-6">
                <div className="pp-card-elevated p-3 text-center">
                  <div className="text-secondary small">Clean Sheets</div>
                  <div className="fs-4 fw-bold text-info tabular-nums">{wrapped.cleanSheets}</div>
                </div>
              </div>
              <div className="col-6">
                <div className="pp-card-elevated p-3 text-center">
                  <div className="text-secondary small">Home Points</div>
                  <div className="fs-4 fw-bold text-white tabular-nums">{wrapped.homeRecord.points}</div>
                </div>
              </div>
              <div className="col-6">
                <div className="pp-card-elevated p-3 text-center">
                  <div className="text-secondary small">Away Points</div>
                  <div className="fs-4 fw-bold text-white tabular-nums">{wrapped.awayRecord.points}</div>
                </div>
              </div>
            </div>
          </Card.Body>
        </Card>
      </Col>
    </Row>
  );
};
