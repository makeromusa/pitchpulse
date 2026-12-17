import React, { useCallback, useEffect, useState } from 'react';
import { Badge, Button, Modal } from 'react-bootstrap';
import { AnimatePresence, motion } from 'motion/react';
import confetti from 'canvas-confetti';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Pause,
  Play,
  Sparkles,
  X,
} from 'lucide-react';
import { getClubTheme, getLeagueConfig } from '../lib/clubThemes';
import { WrappedStats } from '../types/football';

interface WrappedStoryModalProps {
  show: boolean;
  onHide: () => void;
  wrapped: WrappedStats;
}

const TOTAL_SLIDES = 8;
const SLIDE_DURATION_MS = 6000;

export const WrappedStoryModal: React.FC<WrappedStoryModalProps> = ({
  show,
  onHide,
  wrapped,
}) => {
  const [slideIndex, setSlideIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [progress, setProgress] = useState(0);

  const theme = getClubTheme(wrapped.team.name);
  const leagueCfg = getLeagueConfig(wrapped.league);

  const fireConfetti = useCallback(() => {
    try {
      confetti({
        particleCount: 70,
        spread: 75,
        origin: { y: 0.6 },
        colors: [theme.primary, '#ffffff', '#fbbf24', '#38bdf8'],
      });
    } catch {
      // Ignore confetti errors in non-DOM test environments
    }
  }, [theme.primary]);

  useEffect(() => {
    if (show) {
      setSlideIndex(0);
      setProgress(0);
      setPaused(false);
      fireConfetti();
    }
  }, [show, fireConfetti]);

  useEffect(() => {
    if (show && slideIndex === TOTAL_SLIDES - 1) {
      fireConfetti();
    }
  }, [show, slideIndex, fireConfetti]);

  const goNext = useCallback(() => {
    setProgress(0);
    setSlideIndex((prev) => (prev < TOTAL_SLIDES - 1 ? prev + 1 : 0));
  }, []);

  const goPrev = useCallback(() => {
    setProgress(0);
    setSlideIndex((prev) => (prev > 0 ? prev - 1 : 0));
  }, []);

  // Auto-advance timer
  useEffect(() => {
    if (!show || paused) return;
    const interval = setInterval(() => {
      setProgress((prev) => {
        const next = prev + (100 / (SLIDE_DURATION_MS / 100));
        if (next >= 100) {
          goNext();
          return 0;
        }
        return next;
      });
    }, 100);
    return () => clearInterval(interval);
  }, [show, paused, goNext]);

  // Keyboard shortcuts
  useEffect(() => {
    if (!show) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        goNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrev();
      } else if (e.key === ' ') {
        e.preventDefault();
        setPaused((p) => !p);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [show, goNext, goPrev]);

  const handleDownloadCard = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1350;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Background gradient
    const bgGrad = ctx.createLinearGradient(0, 0, 1080, 1350);
    bgGrad.addColorStop(0, '#0b1120');
    bgGrad.addColorStop(1, '#05070e');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, 1080, 1350);

    // Radial club glow
    const rad = ctx.createRadialGradient(540, 260, 40, 540, 260, 560);
    rad.addColorStop(0, theme.glow);
    rad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rad;
    ctx.fillRect(0, 0, 1080, 1350);

    // Header
    ctx.fillStyle = '#94a3b8';
    ctx.font = '700 28px Inter, sans-serif';
    ctx.fillText('PITCHPULSE · SEASON WRAPPED', 80, 105);

    ctx.fillStyle = '#38bdf8';
    ctx.font = '700 30px Inter, sans-serif';
    ctx.fillText(`${leagueCfg.name.toUpperCase()} · ${wrapped.seasonLabel}`, 80, 155);

    // Club Name
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 62px Inter, sans-serif';
    ctx.fillText(wrapped.team.name.slice(0, 26), 80, 250);

    // Archetype badge
    ctx.fillStyle = theme.primary;
    ctx.fillRect(80, 290, 420, 56);
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 26px Inter, sans-serif';
    ctx.fillText(wrapped.archetype.title.toUpperCase(), 104, 327);

    // Stat boxes
    const statsGrid = [
      { label: 'LEAGUE RANK', value: `#${wrapped.position}` },
      { label: 'POINTS', value: `${wrapped.points} pts` },
      { label: 'RECORD', value: `${wrapped.won}W-${wrapped.draw}D-${wrapped.lost}L` },
      { label: 'GOAL DIFF', value: wrapped.goalDifference > 0 ? `+${wrapped.goalDifference}` : `${wrapped.goalDifference}` },
      { label: 'PPG PACE', value: wrapped.ppg.toFixed(2) },
      { label: 'PROJECTED', value: `${wrapped.projectedPoints} pts` },
    ];

    statsGrid.forEach((box, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const x = 80 + col * 475;
      const y = 410 + row * 220;

      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      ctx.fillRect(x, y, 445, 185);
      ctx.strokeStyle = 'rgba(255,255,255,0.14)';
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, 445, 185);

      ctx.fillStyle = '#94a3b8';
      ctx.font = '700 24px Inter, sans-serif';
      ctx.fillText(box.label, x + 32, y + 58);

      ctx.fillStyle = '#ffffff';
      ctx.font = '800 58px Inter, sans-serif';
      ctx.fillText(box.value, x + 32, y + 138);
    });

    // Top Scorer footer
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.fillRect(80, 1085, 920, 140);
    ctx.fillStyle = '#fbbf24';
    ctx.font = '700 24px Inter, sans-serif';
    ctx.fillText('CLUB GOLDEN BOOT', 112, 1138);
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 38px Inter, sans-serif';
    const scorerText = wrapped.topScorer
      ? `${wrapped.topScorer.player.name} (${wrapped.topScorer.goals} goals)`
      : 'Squad Collective Effort';
    ctx.fillText(scorerText, 112, 1192);

    // Branding footer
    ctx.fillStyle = '#64748b';
    ctx.font = '600 22px Inter, sans-serif';
    ctx.fillText('PitchPulse · European Football Intelligence', 80, 1295);

    const link = document.createElement('a');
    const slug = wrapped.team.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    link.download = `${slug}-wrapped-${wrapped.season}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const renderSlideContent = () => {
    switch (slideIndex) {
      case 0:
        return (
          <div className="text-center d-flex flex-column align-items-center justify-content-center gap-3 py-4">
            {wrapped.team.crest && (
              <img src={wrapped.team.crest} alt="" style={{ width: 110, height: 110, objectFit: 'contain' }} />
            )}
            <Badge bg="primary" className="px-3 py-2 text-uppercase">
              {leagueCfg.name} · {wrapped.seasonLabel}
            </Badge>
            <h2 className="pp-display-font display-5 fw-bold text-white mb-0">{wrapped.team.name}</h2>
            <p className="text-info fs-5 fw-semibold mb-0">Your Season Wrapped</p>
            <p className="text-secondary small col-md-9 mb-0">
              {wrapped.playedGames} matchdays analyzed across form, mentality, streaks, and tactical splits.
            </p>
          </div>
        );

      case 1:
        return (
          <div className="text-center d-flex flex-column align-items-center justify-content-center gap-3 py-4">
            <span className="text-uppercase text-info fw-bold small">Standing & Trajectory</span>
            <div className="display-2 fw-bold text-white pp-display-font tabular-nums">#{wrapped.position}</div>
            <div className="fs-4 text-light fw-semibold tabular-nums">
              {wrapped.points} Points · {wrapped.ppg.toFixed(2)} PPG
            </div>
            <div className="pp-card-elevated px-4 py-3 mt-2">
              <div className="text-secondary small">Projected {wrapped.totalSeasonMatches}-Match Finish</div>
              <div className="fs-3 fw-bold text-warning tabular-nums">{wrapped.projectedPoints} pts</div>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="d-flex flex-column justify-content-center gap-3 py-3">
            <div className="text-center">
              <span className="text-uppercase text-info fw-bold small">Firepower & Fortress</span>
              <h3 className="pp-display-font fw-bold text-white mt-1">Both Boxes</h3>
            </div>
            <div className="row g-3 mt-1">
              <div className="col-6">
                <div className="pp-card-elevated p-4 text-center">
                  <div className="text-secondary small">Goals Scored</div>
                  <div className="display-5 fw-bold text-success tabular-nums">{wrapped.goalsFor}</div>
                  <Badge bg="dark" className="border border-success-subtle text-success mt-2">
                    League Attack #{wrapped.attackRank}
                  </Badge>
                </div>
              </div>
              <div className="col-6">
                <div className="pp-card-elevated p-4 text-center">
                  <div className="text-secondary small">Goals Conceded</div>
                  <div className="display-5 fw-bold text-info tabular-nums">{wrapped.goalsAgainst}</div>
                  <Badge bg="dark" className="border border-info-subtle text-info mt-2">
                    League Defense #{wrapped.defenseRank}
                  </Badge>
                </div>
              </div>
            </div>
            <div className="text-center text-secondary small mt-2">
              Clean Sheets: <strong className="text-white">{wrapped.cleanSheets}</strong> · Failed to Score:{' '}
              <strong className="text-white">{wrapped.failedToScore}</strong>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="text-center d-flex flex-column align-items-center justify-content-center gap-3 py-4">
            <span className="text-uppercase text-warning fw-bold small">Momentum & Streaks</span>
            <div className="display-4 fw-bold text-white pp-display-font tabular-nums">
              {wrapped.longestUnbeatenStreak} Unbeaten
            </div>
            <p className="text-secondary mb-1">
              Longest winning run: <strong className="text-success">{wrapped.longestWinStreak}</strong> matches ·
              Current streak: <strong className="text-white">{wrapped.currentStreak}</strong>
            </p>
            <div className="d-flex gap-2 mt-2">
              {wrapped.last5Form.map((r, i) => (
                <span key={i} className={`pp-form-pill pp-form-${r}`} style={{ width: 38, height: 38, fontSize: '1rem' }}>
                  {r}
                </span>
              ))}
            </div>
          </div>
        );

      case 4:
        return (
          <div className="d-flex flex-column justify-content-center gap-3 py-3">
            <div className="text-center">
              <span className="text-uppercase text-info fw-bold small">Half-by-Half Mentality</span>
              <h3 className="pp-display-font fw-bold text-white mt-1">90-Minute Profile</h3>
            </div>
            <div className="pp-card-elevated p-3 d-flex justify-content-between align-items-center">
              <span className="fw-semibold">1st Half Goals</span>
              <span className="fs-4 fw-bold text-info tabular-nums">
                {wrapped.firstHalfGoalsFor} GF / {wrapped.firstHalfGoalsAgainst} GA
              </span>
            </div>
            <div className="pp-card-elevated p-3 d-flex justify-content-between align-items-center">
              <span className="fw-semibold">2nd Half Goals</span>
              <span className="fs-4 fw-bold text-success tabular-nums">
                {wrapped.secondHalfGoalsFor} GF / {wrapped.secondHalfGoalsAgainst} GA
              </span>
            </div>
            <div className="pp-card-elevated p-3 d-flex justify-content-between align-items-center">
              <span className="fw-semibold">Comeback Wins</span>
              <span className="fs-4 fw-bold text-warning tabular-nums">{wrapped.comebackWins}</span>
            </div>
          </div>
        );

      case 5:
        return (
          <div className="d-flex flex-column justify-content-center gap-3 py-3">
            <div className="text-center">
              <span className="text-uppercase text-info fw-bold small">Home vs Away</span>
              <h3 className="pp-display-font fw-bold text-white mt-1">Territory Splits</h3>
            </div>
            <div className="row g-3">
              <div className="col-6">
                <div className="pp-card-elevated p-4 text-center">
                  <div className="text-info fw-bold small mb-1">HOME FORTRESS</div>
                  <div className="fs-2 fw-bold text-white tabular-nums">{wrapped.homeRecord.points} pts</div>
                  <div className="text-secondary small mt-1">
                    {wrapped.homeRecord.won}W · {wrapped.homeRecord.draw}D · {wrapped.homeRecord.lost}L
                  </div>
                </div>
              </div>
              <div className="col-6">
                <div className="pp-card-elevated p-4 text-center">
                  <div className="text-warning fw-bold small mb-1">ON THE ROAD</div>
                  <div className="fs-2 fw-bold text-white tabular-nums">{wrapped.awayRecord.points} pts</div>
                  <div className="text-secondary small mt-1">
                    {wrapped.awayRecord.won}W · {wrapped.awayRecord.draw}D · {wrapped.awayRecord.lost}L
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case 6:
        return (
          <div className="d-flex flex-column justify-content-center gap-3 py-3">
            <div className="text-center">
              <span className="text-uppercase text-warning fw-bold small">Signature Moments</span>
              <h3 className="pp-display-font fw-bold text-white mt-1">Highs &amp; Lessons</h3>
            </div>
            <div className="pp-card-elevated p-4 border-start border-4 border-success">
              <div className="text-success small fw-bold text-uppercase">Biggest Victory</div>
              {wrapped.biggestWin ? (
                <div className="d-flex justify-content-between align-items-center mt-1">
                  <span className="fs-5 fw-bold text-white">
                    {wrapped.biggestWin.isHome ? 'vs' : '@'} {wrapped.biggestWin.opponent}
                  </span>
                  <span className="fs-3 fw-bold text-success tabular-nums">{wrapped.biggestWin.score}</span>
                </div>
              ) : (
                <div className="text-secondary small mt-1">No wins recorded yet.</div>
              )}
            </div>
            <div className="pp-card-elevated p-4 border-start border-4 border-danger">
              <div className="text-danger small fw-bold text-uppercase">Toughest Defeat</div>
              {wrapped.toughestDefeat ? (
                <div className="d-flex justify-content-between align-items-center mt-1">
                  <span className="fs-5 fw-bold text-white">
                    {wrapped.toughestDefeat.isHome ? 'vs' : '@'} {wrapped.toughestDefeat.opponent}
                  </span>
                  <span className="fs-3 fw-bold text-danger tabular-nums">{wrapped.toughestDefeat.score}</span>
                </div>
              ) : (
                <div className="text-secondary small mt-1">Unbeaten so far this season!</div>
              )}
            </div>
          </div>
        );

      default:
        return (
          <div className="text-center d-flex flex-column align-items-center justify-content-center gap-3 py-3">
            <Badge bg="primary" className="px-3 py-2 text-uppercase">
              <Sparkles size={14} className="me-1" /> {wrapped.archetype.badge}
            </Badge>
            <h2 className="pp-display-font display-6 fw-bold text-white mb-0">{wrapped.archetype.title}</h2>
            <p className="text-secondary col-md-9 mb-2">{wrapped.archetype.tagline}</p>

            {wrapped.topScorer && (
              <div className="pp-card-elevated px-4 py-2 mb-2">
                <span className="text-warning small fw-bold">Top Scorer: </span>
                <span className="text-white fw-semibold">
                  {wrapped.topScorer.player.name} ({wrapped.topScorer.goals} goals)
                </span>
              </div>
            )}

            <Button
              variant="light"
              className="fw-bold d-inline-flex align-items-center gap-2 px-4 py-2 rounded-pill"
              onClick={handleDownloadCard}
            >
              <Download size={17} />
              Download 1080×1350 PNG Card
            </Button>
          </div>
        );
    }
  };

  return (
    <Modal
      show={show}
      onHide={onHide}
      centered
      size="lg"
      className="pp-wrapped-modal"
    >
      <div className="pp-story-stage p-4 d-flex flex-column justify-content-between">
        {/* Top Progress Bars + Controls */}
        <div>
          <div className="d-flex gap-2 mb-3">
            {Array.from({ length: TOTAL_SLIDES }).map((_, idx) => {
              const widthPct = idx < slideIndex ? 100 : idx === slideIndex ? progress : 0;
              return (
                <div
                  key={idx}
                  className="pp-story-progress-track"
                  style={{ cursor: 'pointer' }}
                  onClick={() => {
                    setSlideIndex(idx);
                    setProgress(0);
                  }}
                >
                  <div className="pp-story-progress-fill" style={{ width: `${widthPct}%` }} />
                </div>
              );
            })}
          </div>

          <div className="d-flex align-items-center justify-content-between">
            <div className="d-flex align-items-center gap-2">
              {wrapped.team.crest && (
                <img src={wrapped.team.crest} alt="" className="pp-club-crest-sm" />
              )}
              <span className="fw-bold text-white small">{wrapped.team.shortName || wrapped.team.name}</span>
              <span className="text-secondary small">· {slideIndex + 1}/{TOTAL_SLIDES}</span>
            </div>

            <div className="d-flex align-items-center gap-2">
              <Button
                size="sm"
                variant="outline-secondary"
                className="rounded-circle p-1 d-inline-flex align-items-center justify-content-center"
                style={{ width: 32, height: 32 }}
                onClick={() => setPaused((p) => !p)}
                aria-label={paused ? 'Play story' : 'Pause story'}
              >
                {paused ? <Play size={14} /> : <Pause size={14} />}
              </Button>
              <Button
                size="sm"
                variant="outline-secondary"
                className="rounded-circle p-1 d-inline-flex align-items-center justify-content-center"
                style={{ width: 32, height: 32 }}
                onClick={onHide}
                aria-label="Close wrapped story"
              >
                <X size={15} />
              </Button>
            </div>
          </div>
        </div>

        {/* Animated Slide Stage */}
        <div className="my-auto py-3">
          <AnimatePresence mode="wait">
            <motion.div
              key={slideIndex}
              initial={{ opacity: 0, y: 18, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -14, scale: 0.98 }}
              transition={{ duration: 0.28, ease: 'easeOut' }}
            >
              {renderSlideContent()}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Bottom Navigation */}
        <div className="d-flex align-items-center justify-content-between pt-2 border-top border-secondary-subtle">
          <Button
            size="sm"
            variant="outline-light"
            className="rounded-pill px-3 d-inline-flex align-items-center gap-1"
            onClick={goPrev}
            disabled={slideIndex === 0}
          >
            <ChevronLeft size={16} /> Prev
          </Button>
          <span className="text-secondary d-none d-sm-inline" style={{ fontSize: '0.75rem' }}>
            Use ← / → arrows · Space to pause
          </span>
          <Button
            size="sm"
            variant="primary"
            className="rounded-pill px-3 d-inline-flex align-items-center gap-1"
            onClick={goNext}
          >
            {slideIndex === TOTAL_SLIDES - 1 ? 'Restart' : 'Next'} <ChevronRight size={16} />
          </Button>
        </div>
      </div>
    </Modal>
  );
};
