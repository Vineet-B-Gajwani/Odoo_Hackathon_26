import Card from './Card';

export default function ChartCard({ title, action, children, className }) {
  return (
    <Card className={className}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-gray-900 dark:text-slate-100">{title}</h3>
        {action && <div>{action}</div>}
      </div>
      <div className="h-64">{children}</div>
    </Card>
  );
}
