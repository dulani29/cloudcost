import React from "react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";

export default function DonutChart({ data, format }) {
  return <ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={data} dataKey="value" innerRadius="72%" outerRadius="100%" startAngle={90} endAngle={-270} stroke="none">{data.map(p => <Cell key={p.name} fill={p.color}/>)}</Pie><Tooltip formatter={v => format(v)}/></PieChart></ResponsiveContainer>;
}
