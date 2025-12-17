export default function StatsCard({ title, value, icon: Icon, bgColor = 'bg-base-100', iconColor = 'text-primary' }) {
    return (
        <div className={`${bgColor} rounded-lg p-6 shadow-sm border border-base-300`}>
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-sm text-base-content/60 mb-1">{title}</p>
                    <h3 className="text-3xl font-bold text-base-content">{value}</h3>
                </div>
                <div className={`w-12 h-12 rounded-lg bg-base-200 flex items-center justify-center ${iconColor}`}>
                    <Icon size={24} />
                </div>
            </div>
        </div>
    );
}
