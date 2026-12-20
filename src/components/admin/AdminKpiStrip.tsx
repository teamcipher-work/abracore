import { useState } from 'react';
import { BarChart3, ChevronDown, ChevronUp, Sparkles, TrendingUp, Users } from 'lucide-react';
import { BUSINESS_VERTICAL_OPTIONS, type AdminStatsResponse } from '../../types/leads';

interface AdminKpiStripProps {
  stats: AdminStatsResponse | null;
  verticalFilter: string;
  onFilterNewLeads: () => void;
  onToggleVerticalFilter: (vertical: string) => void;
}

export function AdminKpiStrip({
  stats,
  verticalFilter,
  onFilterNewLeads,
  onToggleVerticalFilter,
}: AdminKpiStripProps) {
  const [showInsights, setShowInsights] = useState(false);

  const activePipelineCount =
    (stats?.statusCounts.qualified || 0) + (stats?.statusCounts.proposal_sent || 0);

  return (
    <div className="space-y-3">
      {/* 4 Clean KPI Cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-sm border border-[#E5E2DC] bg-white p-4">
          <div className="flex items-center justify-between text-xs font-medium text-[#3A3F4B]">
            <span>Total Enquiries</span>
            <Users className="h-4 w-4 text-[#C89D3C]" aria-hidden="true" />
          </div>
          <div className="mt-2 font-display text-2xl font-bold text-[#0F233C]">
            {stats?.totalLeads ?? '—'}
          </div>
        </div>

        <button
          type="button"
          onClick={onFilterNewLeads}
          className="cursor-pointer rounded-sm border border-[#E5E2DC] bg-white p-4 text-left transition-colors duration-150 hover:border-[#C89D3C]"
        >
          <div className="flex items-center justify-between text-xs font-medium text-[#3A3F4B]">
            <span>Needs Action (New)</span>
            <Sparkles className="h-4 w-4 text-amber-600" aria-hidden="true" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-display text-2xl font-bold text-[#0F233C]">
              {stats?.statusCounts.new ?? '—'}
            </span>
            <span className="text-[11px] font-medium text-[#C89D3C]">Click to view</span>
          </div>
        </button>

        <div className="rounded-sm border border-[#E5E2DC] bg-white p-4">
          <div className="flex items-center justify-between text-xs font-medium text-[#3A3F4B]">
            <span>Active Pipeline</span>
            <TrendingUp className="h-4 w-4 text-[#0F233C]" aria-hidden="true" />
          </div>
          <div className="mt-2 font-display text-2xl font-bold text-[#0F233C]">
            {stats ? activePipelineCount : '—'}
          </div>
        </div>

        <div className="rounded-sm border border-[#E5E2DC] bg-white p-4">
          <div className="text-xs font-medium text-[#3A3F4B]">Won Deals</div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-display text-2xl font-bold text-emerald-800">
              {stats?.statusCounts.won ?? '—'}
            </span>
            <span className="text-xs font-medium text-[#3A3F4B]">
              ({stats ? `${stats.conversionRate}%` : '—'})
            </span>
          </div>
        </div>
      </div>

      {/* Collapsible Insights Drawer */}
      {stats && (
        <div>
          <button
            type="button"
            onClick={() => setShowInsights((prev) => !prev)}
            className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 text-xs font-semibold text-[#0F233C] transition-colors hover:text-[#B0862B]"
          >
            <BarChart3 className="h-3.5 w-3.5 text-[#C89D3C]" aria-hidden="true" />
            <span>{showInsights ? 'Hide Vertical & Weekly Insights' : 'Show Vertical & Weekly Insights'}</span>
            {showInsights ? (
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </button>

          {showInsights && (
            <div className="mt-3 grid grid-cols-1 gap-4 lg:grid-cols-12">
              <div className="rounded-sm border border-[#E5E2DC] bg-white p-4 lg:col-span-7">
                <div className="text-xs font-semibold uppercase tracking-wider text-[#0F233C]">
                  By Business Vertical
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
                  {BUSINESS_VERTICAL_OPTIONS.map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => onToggleVerticalFilter(v)}
                      className={`cursor-pointer rounded-sm border p-2.5 text-left transition-colors duration-150 ${
                        verticalFilter === v
                          ? 'border-[#C89D3C] bg-[#0F233C] text-[#FAF8F5]'
                          : 'border-[#E5E2DC] bg-[#FAF8F5] text-[#181A1F] hover:border-[#C89D3C]'
                      }`}
                    >
                      <div className="truncate text-[11px] font-medium opacity-80">{v}</div>
                      <div className="mt-1 font-display text-lg font-bold">
                        {stats.verticalCounts[v] || 0}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-sm border border-[#E5E2DC] bg-white p-4 lg:col-span-5">
                <div className="text-xs font-semibold uppercase tracking-wider text-[#0F233C]">
                  Last 7 Days Trend
                </div>
                <div className="mt-3 flex h-16 items-end gap-2">
                  {(() => {
                    const maxCount = Math.max(1, ...stats.recentTrend.map((d) => d.count));
                    return stats.recentTrend.map((day) => {
                      const heightPct = Math.max(10, Math.round((day.count / maxCount) * 100));
                      return (
                        <div
                          key={day.date}
                          className="flex flex-1 flex-col items-center gap-1"
                          title={`${day.label}: ${day.count} leads`}
                        >
                          <span className="font-mono text-[10px] font-semibold text-[#0F233C]">
                            {day.count}
                          </span>
                          <div
                            style={{ height: `${heightPct}%` }}
                            className="w-full rounded-t-xs bg-[#0F233C]"
                          />
                          <span className="truncate text-[10px] text-[#3A3F4B]">{day.label}</span>
                        </div>
                      );
                    });
                  })()}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
