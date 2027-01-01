import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis,Tooltip, CartesianGrid } from "recharts";
import { formatPrice, shortNumber } from "../../utils/format";
const SalesBarChart = ({data, metric}) => {
    if (data.length === 0) return <p className="text-muted mb-0">Tanlangan davrda sotuv yo'q</p> 

    const height = Math.max(220, data.length * 44 + 40)
    return(
        <ResponsiveContainer width="100%" height={height}>
            <BarChart data={data} layout="vertical" margin={{ left: 8, right: 24}}>
                <CartesianGrid strokeDasharray="3 3"/>
                <XAxis type="number" tickFormatter={metric === 'revenue' ? shortNumber : undefined}/>
                <YAxis type="category" dataKey="name" width={120} tick={{fontSize: 12}}/>
                <Tooltip formatter={(v) => (metric === 'revenue' ? formatPrice(v) : `${v} dona`)}/>
                <Bar 
                dataKey={metric}
                name={metric === 'revenue' ? 'Summa' : 'Soni'}
                fill="#0d6efd"
                radius={[0, 4, 4, 0]}
                />
            </BarChart>

        </ResponsiveContainer>
    )
}
export default SalesBarChart;