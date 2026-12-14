import type { MetricDataPoint } from '@/types';

// Trig/HDL ratio per report date. Uses the lab's own reported ratio when there is one;
// otherwise computes triglycerides ÷ HDL for dates that have both.
export function buildTrigHdlPoints(
  labPoints: MetricDataPoint[],
  trigPoints: MetricDataPoint[],
  hdlPoints: MetricDataPoint[]
): MetricDataPoint[] {
  const labDates = new Set(labPoints.filter(d => d.value != null).map(d => d.report_date));
  const hdlByDate = new Map(hdlPoints.map(d => [d.report_date, d.value]));

  const computed: MetricDataPoint[] = trigPoints
    .filter(d => d.value != null && hdlByDate.get(d.report_date) != null && !labDates.has(d.report_date))
    .map(d => {
      const ratio = Math.round(((d.value as number) / (hdlByDate.get(d.report_date) as number)) * 100) / 100;
      return {
        report_date: d.report_date,
        report_id: d.report_id,
        lab_name: d.lab_name,
        value: ratio,
        unit: null,
        ref_range_low: null,
        ref_range_high: 2,
        ref_range_text: '<2',
        status: ratio > 2 ? 'high' : 'normal',
        method: null,
        advice: ratio > 2
          ? `Trig/HDL ratio of ${ratio} is above the ideal of <2, indicating insulin resistance and elevated cardiovascular risk.`
          : null,
      };
    });

  return [...labPoints.filter(d => d.value != null), ...computed]
    .sort((a, b) => a.report_date.localeCompare(b.report_date));
}
