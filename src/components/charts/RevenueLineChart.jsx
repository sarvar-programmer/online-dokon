import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";
import { formatPrice,shortNumber } from "../../utils/format";

const RevenueLineChart = ({ data }) => {
    if (data.length === 0) return <p className="text-muted mb-0">Tanlangan davrda tushum yo'q</p>

    return(
        <ResponsiveContainer width="100%" height={260}>
            <LineChart data={data} margin={{ left: 8, right: 16, top: 8 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day"/>
                <YAxis tickFormatter={shortNumber} width={64}/>
                <Tooltip formatter={(v) => formatPrice(v)}/>
                <Line type="monotone" dataKey="revenue" name="tushum" stroke="#198754" strokeWidth={2}/>
            </LineChart>
        </ResponsiveContainer>
    )
}
export default RevenueLineChart