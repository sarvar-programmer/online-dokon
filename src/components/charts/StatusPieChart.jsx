import { ResponsiveContainer, PieChart, Pie, Tooltip, Legend } from "recharts";
import { STATUS_COLORS } from "../../utils/constants";
const StatusPieChart = ({ data }) => {
    if (data.length === 0) return <p className="text-muted mb-0">Buyurtma yo'q</p>

    const ChartData = data.map((d) => ({ ...d, fill: STATUS_COLORS[d.name] }))

    return (
        <ResponsiveContainer width="100%" height={260}>
            <PieChart>
                <Pie
                    data={ChartData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={50}
                    outerRadius={85}
                    label
                />
                <Tooltip formatter={(v) => `${v} ta`}/>
                <Legend/>
            </PieChart>
        </ResponsiveContainer>
    )
}
export default StatusPieChart