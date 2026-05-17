const COLORS = [
  'bg-red-500',
  'bg-amber-500',
  'bg-yellow-400',
  'bg-blue-500',
  'bg-purple-500',
  'bg-teal-500',
];

export default function BarChart({ data }) {
  const maxVal = Math.max(...data.map(d => d.count), 1);

  return (
    <div className="bg-white rounded-xl shadow-md border border-gray-100 p-5">
      <h3 className="text-sm font-semibold text-gray-700 mb-4">Issues by Type</h3>
      <div className="space-y-3">
        {data.map((item, i) => (
          <div key={item.label} className="flex items-center gap-3">
            <span className="text-xs text-gray-500 w-28 truncate text-right shrink-0">{item.label}</span>
            <div className="flex-1 bg-gray-100 rounded-full h-6 overflow-hidden">
              <div
                className={`h-full rounded-full ${COLORS[i % COLORS.length]} transition-all duration-700 ease-out flex items-center justify-end pr-2`}
                style={{ width: `${Math.max((item.count / maxVal) * 100, item.count > 0 ? 8 : 0)}%` }}
              >
                {item.count > 0 && (
                  <span className="text-xs font-bold text-white">{item.count}</span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
