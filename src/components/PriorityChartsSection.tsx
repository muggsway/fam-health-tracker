import { PRIORITY_METRICS } from '@/lib/metrics-config';
import type { MetricsByCategory, MetricDataPoint, MetricWithHistory } from '@/types';
import { buildTrigHdlPoints } from '@/lib/trig-hdl';
import PriorityChart from './PriorityChart';
import WeightChart from './WeightChart';

interface PriorityChartsSectionProps {
  metricsByCategory: MetricsByCategory;
  profileId: string;
  weightRefreshKey?: number;
}

export default function PriorityChartsSection({ metricsByCategory, profileId, weightRefreshKey }: PriorityChartsSectionProps) {
  const allMetrics = Object.values(metricsByCategory).flat();
  const byKey = new Map(allMetrics.map((m) => [m.metric_key, m]));
  const pts = (m?: MetricWithHistory) => m?.dataPoints ?? [];
  const trigHdlPoints = buildTrigHdlPoints(
    pts(byKey.get('trig_hdl_ratio')), pts(byKey.get('triglycerides')), pts(byKey.get('hdl_cholesterol'))
  );

  const chartsWithData = PRIORITY_METRICS.filter((cfg) => {
    if (cfg.key === 'trig_hdl_ratio') {
      return trigHdlPoints.length > 0;
    }
    const m = byKey.get(cfg.key);
    return m && m.dataPoints.some((d) => d.value != null);
  });

  if (chartsWithData.length === 0) return null;

  return (
    <div>
      <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
        Priority Metrics — Trends
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {/* Weight chart always first */}
        <WeightChart profileId={profileId} refreshKey={weightRefreshKey} />

        {PRIORITY_METRICS.map((cfg) => {
          let dataPoints: MetricDataPoint[];
          if (cfg.key === 'trig_hdl_ratio') {
            dataPoints = trigHdlPoints;
          } else {
            dataPoints = byKey.get(cfg.key)?.dataPoints ?? [];
          }
          return (
            <PriorityChart
              key={cfg.key}
              config={cfg}
              dataPoints={dataPoints}
            />
          );
        })}
      </div>
    </div>
  );
}
