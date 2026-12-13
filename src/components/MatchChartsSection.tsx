import { BarChart3, TrendingUp } from 'lucide-react';
import { Translations } from '../i18n/translations';
import { MatchState } from '../types/cricket';
import { buildInningsOvers, getTeamById } from '../utils/cricketEngine';

interface MatchChartsSectionProps {
  match: MatchState;
  t: Translations;
}

interface SeriesPoint {
  overNumber: number;
  runs: number;
  cumulative: number;
  wickets: number;
}

function buildOverSeries(overs: ReturnType<typeof buildInningsOvers>): SeriesPoint[] {
  let running = 0;
  return overs.map((ov) => {
    running += ov.runs;
    return {
      overNumber: ov.overNumber,
      runs: ov.runs,
      cumulative: running,
      wickets: ov.wickets,
    };
  });
}

export function MatchChartsSection({ match, t }: MatchChartsSectionProps) {
  const inn1 = match.innings[0];
  const inn2 = match.innings[1];

  const overs1 = inn1 ? buildInningsOvers(inn1) : [];
  const overs2 = inn2 ? buildInningsOvers(inn2) : [];

  const series1 = buildOverSeries(overs1);
  const series2 = buildOverSeries(overs2);

  const hasAnyData = series1.length > 0 || series2.length > 0;
  const maxOversPlayed = Math.max(
    series1.length > 0 ? series1[series1.length - 1].overNumber : 0,
    series2.length > 0 ? series2[series2.length - 1].overNumber : 0
  );

  const team1 = inn1 ? getTeamById(match.teams, inn1.battingTeamId) : match.teams[0];
  const team2 = inn2 ? getTeamById(match.teams, inn2.battingTeamId) : match.teams[1];

  if (!hasAnyData) {
    return (
      <section className="rounded-2xl bg-[#0e1613] border border-white/10 p-5 space-y-2">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-emerald-400 shrink-0" />
          <h3 className="text-sm font-bold text-white">{t.chartsSectionTitle}</h3>
        </div>
        <p className="text-xs text-slate-400">{t.chartsEmptyState}</p>
      </section>
    );
  }

  // Manhattan scale
  const overNumbers = Array.from({ length: Math.max(1, maxOversPlayed) }, (_, i) => i + 1);
  const byOver1 = new Map(series1.map((p) => [p.overNumber, p]));
  const byOver2 = new Map(series2.map((p) => [p.overNumber, p]));
  const maxRunsPerOver = Math.max(
    6,
    ...series1.map((p) => p.runs),
    ...series2.map((p) => p.runs)
  );
  const manhattanYMax = Math.ceil(maxRunsPerOver / 2) * 2;

  // Worm chart SVG geometry
  const wormW = 340;
  const wormH = 190;
  const padL = 32;
  const padR = 14;
  const padT = 16;
  const padB = 26;
  const plotW = wormW - padL - padR;
  const plotH = wormH - padT - padB;

  const wormXMax = Math.max(1, maxOversPlayed);
  const maxCumRuns = Math.max(
    10,
    series1.length > 0 ? series1[series1.length - 1].cumulative : 0,
    series2.length > 0 ? series2[series2.length - 1].cumulative : 0
  );
  const wormYMax = Math.ceil(maxCumRuns / 10) * 10;

  const xPos = (overNum: number) => padL + (overNum / wormXMax) * plotW;
  const yPos = (cumRuns: number) => padT + plotH - (cumRuns / wormYMax) * plotH;

  const polylinePoints = (series: SeriesPoint[]) => {
    const pts = [`${xPos(0).toFixed(1)},${yPos(0).toFixed(1)}`];
    for (const p of series) {
      pts.push(`${xPos(p.overNumber).toFixed(1)},${yPos(p.cumulative).toFixed(1)}`);
    }
    return pts.join(' ');
  };

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(wormYMax * f));

  return (
    <section className="space-y-3">
      <div className="flex items-center gap-2">
        <BarChart3 className="w-4 h-4 text-emerald-400 shrink-0" />
        <h3 className="text-sm sm:text-base font-bold text-white">
          {t.chartsSectionTitle}
        </h3>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Manhattan Chart */}
        <div className="rounded-2xl bg-[#0e1613] border border-white/10 p-4 space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                <BarChart3 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>{t.manhattanTitle}</span>
              </h4>
              <p className="text-[11px] text-slate-400">{t.manhattanSub}</p>
            </div>
            <div className="flex items-center gap-2.5 text-[10.5px] font-semibold shrink-0">
              {inn1 && (
                <span className="inline-flex items-center gap-1 text-emerald-300">
                  <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500 inline-block" />
                  {team1.shortName}
                </span>
              )}
              {inn2 && (
                <span className="inline-flex items-center gap-1 text-lime-300">
                  <span className="w-2.5 h-2.5 rounded-sm bg-emerald-200 inline-block" />
                  {team2.shortName}
                </span>
              )}
            </div>
          </div>

          <div className="overflow-x-auto pb-1">
            <div
              className="flex items-end gap-2 pt-7 pb-1 border-b border-white/10"
              style={{ minWidth: `${Math.max(260, overNumbers.length * (inn2 ? 42 : 30))}px` }}
            >
              {overNumbers.map((ovNum) => {
                const p1 = byOver1.get(ovNum);
                const p2 = byOver2.get(ovNum);
                const h1 = p1
                  ? Math.max(8, Math.round((p1.runs / manhattanYMax) * 124))
                  : 0;
                const h2 = p2
                  ? Math.max(8, Math.round((p2.runs / manhattanYMax) * 124))
                  : 0;

                return (
                  <div
                    key={ovNum}
                    className="flex-1 min-w-[26px] flex flex-col items-center justify-end"
                  >
                    <div className="h-[154px] flex items-end justify-center gap-0.5 w-full">
                      {p1 && (
                        <div className="flex flex-col items-center justify-end gap-0.5">
                          {p1.wickets > 0 && (
                            <span className="px-1 rounded bg-rose-600 text-white text-[9px] font-bold leading-tight font-mono-num">
                              {p1.wickets > 1 ? `${p1.wickets}W` : 'W'}
                            </span>
                          )}
                          <span className="text-[9.5px] font-mono-num text-emerald-200 leading-none">
                            {p1.runs}
                          </span>
                          <div
                            style={{ height: `${h1}px` }}
                            className={`rounded-t-sm bg-emerald-500 ${
                              inn2 ? 'w-3.5 sm:w-4' : 'w-5 sm:w-6'
                            }`}
                          />
                        </div>
                      )}
                      {p2 && (
                        <div className="flex flex-col items-center justify-end gap-0.5">
                          {p2.wickets > 0 && (
                            <span className="px-1 rounded bg-rose-600 text-white text-[9px] font-bold leading-tight font-mono-num">
                              {p2.wickets > 1 ? `${p2.wickets}W` : 'W'}
                            </span>
                          )}
                          <span className="text-[9.5px] font-mono-num text-lime-100 leading-none">
                            {p2.runs}
                          </span>
                          <div
                            style={{ height: `${h2}px` }}
                            className="w-3.5 sm:w-4 rounded-t-sm bg-emerald-200"
                          />
                        </div>
                      )}
                    </div>
                    <span className="mt-1.5 text-[10.5px] font-mono-num text-slate-400 tabular-nums">
                      {ovNum}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="text-[10px] text-slate-500 text-center">
            {t.chartOverAxis}
          </div>
        </div>

        {/* Worm Chart */}
        <div className="rounded-2xl bg-[#0e1613] border border-white/10 p-4 space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>{t.wormTitle}</span>
              </h4>
              <p className="text-[11px] text-slate-400">{t.wormSub}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 text-[10.5px] font-semibold shrink-0">
              {inn1 && (
                <span className="inline-flex items-center gap-1 text-emerald-300">
                  <span className="w-3 h-0.5 bg-emerald-400 inline-block rounded" />
                  {team1.shortName} ({inn1.runs})
                </span>
              )}
              {inn2 && (
                <span className="inline-flex items-center gap-1 text-lime-200">
                  <span className="w-3 h-0.5 bg-emerald-200 inline-block rounded" />
                  {team2.shortName} ({inn2.runs})
                </span>
              )}
            </div>
          </div>

          <div className="w-full">
            <svg
              viewBox={`0 0 ${wormW} ${wormH}`}
              className="w-full h-auto overflow-visible"
              role="img"
              aria-label={t.wormTitle}
            >
              {/* Horizontal Grid Lines & Y Labels */}
              {yTicks.map((tick) => {
                const y = yPos(tick);
                return (
                  <g key={tick}>
                    <line
                      x1={padL}
                      y1={y}
                      x2={wormW - padR}
                      y2={y}
                      stroke="rgba(255,255,255,0.08)"
                      strokeDasharray={tick === 0 ? undefined : '3 3'}
                    />
                    <text
                      x={padL - 5}
                      y={y + 3}
                      textAnchor="end"
                      fill="#94a3b8"
                      fontSize="9"
                      fontFamily="monospace"
                    >
                      {tick}
                    </text>
                  </g>
                );
              })}

              {/* X-Axis Over Labels */}
              {Array.from({ length: wormXMax + 1 }, (_, i) => i).map((ovNum) => {
                // Prevent crowding if many overs
                const step = wormXMax > 14 ? 4 : wormXMax > 8 ? 2 : 1;
                if (ovNum !== 0 && ovNum !== wormXMax && ovNum % step !== 0) {
                  return null;
                }
                return (
                  <text
                    key={ovNum}
                    x={xPos(ovNum)}
                    y={wormH - 8}
                    textAnchor="middle"
                    fill="#94a3b8"
                    fontSize="9"
                    fontFamily="monospace"
                  >
                    {ovNum}
                  </text>
                );
              })}

              {/* 1st Innings Line */}
              {series1.length > 0 && (
                <g>
                  <polyline
                    fill="none"
                    stroke="#10b981"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={polylinePoints(series1)}
                  />
                  {series1.map((p) => (
                    <g key={`i1_${p.overNumber}`}>
                      <circle
                        cx={xPos(p.overNumber)}
                        cy={yPos(p.cumulative)}
                        r={p.wickets > 0 ? 4 : 2.5}
                        fill={p.wickets > 0 ? '#e11d48' : '#10b981'}
                        stroke="#0e1613"
                        strokeWidth="1.2"
                      />
                    </g>
                  ))}
                </g>
              )}

              {/* 2nd Innings Line */}
              {series2.length > 0 && (
                <g>
                  <polyline
                    fill="none"
                    stroke="#a7f3d0"
                    strokeWidth="2.5"
                    strokeDasharray="4 2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={polylinePoints(series2)}
                  />
                  {series2.map((p) => (
                    <g key={`i2_${p.overNumber}`}>
                      <circle
                        cx={xPos(p.overNumber)}
                        cy={yPos(p.cumulative)}
                        r={p.wickets > 0 ? 4 : 2.5}
                        fill={p.wickets > 0 ? '#f43f5e' : '#a7f3d0'}
                        stroke="#0e1613"
                        strokeWidth="1.2"
                      />
                    </g>
                  ))}
                </g>
              )}
            </svg>
          </div>
          <div className="flex items-center justify-between text-[10px] text-slate-500 px-1">
            <span>{t.chartRunsAxis}</span>
            <span>{t.chartOverAxis}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
