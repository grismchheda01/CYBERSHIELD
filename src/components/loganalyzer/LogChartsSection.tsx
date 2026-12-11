import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { LogAnalysisReport } from '../../utils/logAnalysisEngine';

interface LogChartsSectionProps {
  report: LogAnalysisReport;
}

const TOOLTIP_STYLE = {
  backgroundColor: '#FFFFFF',
  borderColor: '#E2E8F0',
  borderRadius: '14px',
  color: '#172554',
  fontSize: '12px',
  boxShadow: '0 12px 28px -8px rgba(23, 37, 84, 0.16)',
};

export function LogChartsSection({ report }: LogChartsSectionProps) {
  const activeLevels = report.levelDistribution.filter((d) => d.value > 0);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      {/* A. LOG LEVEL DISTRIBUTION (Doughnut Chart) */}
      <div className="aurora-card p-6">
        <h3 className="font-display text-base font-bold text-[#172554] dark:text-white">
          Log Level Distribution
        </h3>
        <p className="mt-1 text-xs text-[#64748B] dark:text-slate-400">
          Breakdown across INFO, WARNING, ERROR, and CRITICAL events.
        </p>

        <div className="mt-4 h-64 w-full">
          {activeLevels.length === 0 ? (
            <div className="flex h-full items-center justify-center text-xs text-[#64748B] dark:text-slate-400">
              No level data available.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={activeLevels}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="45%"
                  innerRadius={52}
                  outerRadius={80}
                  paddingAngle={3}
                  stroke="none"
                >
                  {activeLevels.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Legend
                  verticalAlign="bottom"
                  height={36}
                  wrapperStyle={{ fontSize: '12px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* B. SECURITY EVENTS OVER TIME (Line Chart) */}
      <div className="aurora-card p-6">
        <h3 className="font-display text-base font-bold text-[#172554] dark:text-white">
          Security Events Over Time
        </h3>
        <p className="mt-1 text-xs text-[#64748B] dark:text-slate-400">
          Total log volume compared against security alerts per window.
        </p>

        <div className="mt-4 h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={report.eventsOverTime}
              margin={{ top: 8, right: 12, left: -16, bottom: 4 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(100,116,139,0.2)" />
              <XAxis
                dataKey="time"
                tick={{ fontSize: 11, fill: '#64748B' }}
                axisLine={{ stroke: 'rgba(100,116,139,0.25)' }}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fontSize: 11, fill: '#64748B' }}
                axisLine={{ stroke: 'rgba(100,116,139,0.25)' }}
              />
              <Tooltip contentStyle={TOOLTIP_STYLE} />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Line
                type="monotone"
                dataKey="totalEvents"
                name="Total Events"
                stroke="#635BFF"
                strokeWidth={2.5}
                dot={{ r: 3.5, fill: '#635BFF' }}
                activeDot={{ r: 5 }}
              />
              <Line
                type="monotone"
                dataKey="securityEvents"
                name="Security Events"
                stroke="#EF4444"
                strokeWidth={2.5}
                dot={{ r: 3.5, fill: '#EF4444' }}
                activeDot={{ r: 5 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* C. THREAT CATEGORY DISTRIBUTION (Bar Chart) */}
      <div className="aurora-card p-6">
        <h3 className="font-display text-base font-bold text-[#172554] dark:text-white">
          Threat Category Distribution
        </h3>
        <p className="mt-1 text-xs text-[#64748B] dark:text-slate-400">
          Matched indicators by rule category.
        </p>

        <div className="mt-4 h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={report.threatCategoryDistribution}
              margin={{ top: 8, right: 12, left: -16, bottom: 20 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(100,116,139,0.2)" />
              <XAxis
                dataKey="category"
                tick={{ fontSize: 10, fill: '#64748B' }}
                interval={0}
                angle={-18}
                textAnchor="end"
                axisLine={{ stroke: 'rgba(100,116,139,0.25)' }}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fontSize: 11, fill: '#64748B' }}
                axisLine={{ stroke: 'rgba(100,116,139,0.25)' }}
              />
              <Tooltip contentStyle={TOOLTIP_STYLE} />
              <Bar dataKey="count" name="Events" radius={[6, 6, 0, 0]}>
                {report.threatCategoryDistribution.map((entry, idx) => (
                  <Cell
                    key={entry.category}
                    fill={
                      idx === 4
                        ? '#EF4444'
                        : idx === 3
                          ? '#A78BFA'
                          : idx === 2
                            ? '#38BDF8'
                            : idx === 1
                              ? '#F59E0B'
                              : '#635BFF'
                    }
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
