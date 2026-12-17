import { Users, UserCheck, Award, Building2 } from 'lucide-react';

export function StatsCards({ stats }) {
  const cards = [
    {
      label: 'Total Students',
      value: stats.total,
      icon: Users,
      iconBg: 'bg-indigo-50 text-indigo-600',
      subtext: 'All enrolled records',
    },
    {
      label: 'Active Students',
      value: stats.active,
      icon: UserCheck,
      iconBg: 'bg-emerald-50 text-emerald-600',
      subtext: 'Currently studying',
    },
    {
      label: 'Graduated',
      value: stats.graduated,
      icon: Award,
      iconBg: 'bg-violet-50 text-violet-600',
      subtext: `${stats.inactive + stats.suspended} inactive / suspended`,
    },
    {
      label: 'Departments',
      value: stats.totalDepartments,
      icon: Building2,
      iconBg: 'bg-amber-50 text-amber-600',
      subtext: 'Academic programs',
    },
  ];

  return (
    <section aria-label="Dashboard statistics" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-slate-300"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">{card.label}</p>
              <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${card.iconBg}`}>
                <Icon className="h-4.5 w-4.5" />
              </div>
            </div>
            <p className="mt-3 text-2xl font-bold tracking-tight text-slate-900">
              {card.value}
            </p>
            <p className="mt-1 text-xs text-slate-500">{card.subtext}</p>
          </div>
        );
      })}
    </section>
  );
}
