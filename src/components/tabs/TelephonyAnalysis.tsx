import React, { useMemo } from 'react';
import { Target, PhoneCall, Radio, ThumbsUp, XCircle } from 'lucide-react';
import { SurveyRecord } from '../../types';
import { StatCard, DonutChart, CustomBarChart, VerticalBarChart } from '../shared/Charts';

interface TelephonyAnalysisProps {
    data: SurveyRecord[];
    brandName: string;
}

export const TelephonyAnalysis: React.FC<TelephonyAnalysisProps> = ({ data, brandName }) => {
    const total = data.length;

    const getStats = (field: keyof SurveyRecord) => {
        const counts: Record<string, number> = {};
        data.forEach(r => {
            let val = r[field]?.trim();
            if (!val || val.toLowerCase() === 'nan' || val.toLowerCase() === 'null' || val === '') return;
            val = val.replace(/^"|"$/g, '');
            val = val.charAt(0).toUpperCase() + val.slice(1).toLowerCase();
            counts[val] = (counts[val] || 0) + 1;
        });

        const totalValid = Object.values(counts).reduce((a, b) => a + b, 0);

        return Object.entries(counts)
            .map(([name, value]) => ({
                name,
                value,
                percent: totalValid > 0 ? (value / totalValid) * 100 : 0
            }))
            .sort((a, b) => b.value - a.value);
    };

    // 1. Conocimiento
    const conocimientoStats = useMemo(() => getStats('conocimiento'), [data]);
    const percentConocimiento = conocimientoStats.find(s => s.name.toLowerCase().startsWith('sí') || s.name.toLowerCase().startsWith('si'))?.percent || 0;

    // 2. Ventajas
    const ventaja1Stats = useMemo(() => getStats('ventaja1'), [data]);
    const ventaja2Stats = useMemo(() => getStats('ventaja2'), [data]);
    const ventaja3Stats = useMemo(() => getStats('ventaja3'), [data]);
    // const ventajaNoConociaStats = useMemo(() => getStats('ventajaNoConocia'), [data]);
    // Combine Advantages
    const combinedVentajas = useMemo(() => {
        const counts: Record<string, number> = {};
        let totalValids = 0;
        const addStats = (stats: { name: string, value: number }[]) => {
            stats.forEach(s => {
                const label = s.name;
                if (label && label.trim().length > 0 && !label.toLowerCase().includes('no conocía')) {
                    counts[label] = (counts[label] || 0) + s.value;
                    totalValids += s.value;
                }
            });
        };
        addStats(ventaja1Stats);
        addStats(ventaja2Stats);
        addStats(ventaja3Stats);
        return Object.entries(counts)
            .map(([name, value]) => ({
                name,
                value,
                percent: totalValids > 0 ? (value / totalValids) * 100 : 0
            }))
            .sort((a, b) => b.value - a.value);
    }, [ventaja1Stats, ventaja2Stats, ventaja3Stats]);

    // 3. Razón No Cambio
    const razonNoCambioStats = useMemo(() => getStats('razonNoCambio'), [data]);

    // 4. Ciudades
    const ciudadStats = useMemo(() => getStats('ciudad'), [data]);

    return (
        <div className="space-y-8 animate-fadeIn pb-12">
            <div className="flex justify-center">
                <div className="w-full max-w-md">
                    <StatCard icon={Target} label={`Conocimiento de ${brandName}`} value={`${percentConocimiento.toFixed(1)}%`} color="bg-gradient-to-br from-green-50 to-green-100" />
                </div>
            </div>

            <h2 className="text-2xl font-bold text-gray-800 border-b border-gray-200 pb-2 mt-8 mb-6">Detalle de Resultados - {brandName}</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <DonutChart
                    data={conocimientoStats}
                    title={`¿Conoces el servicio de telefonía ${brandName}?`}
                    icon={Radio}
                    total={total}
                />

                <CustomBarChart
                    data={combinedVentajas}
                    title="Ventajas Reconocidas"
                    xKey="percent"
                    yKey="name"
                    icon={<ThumbsUp className="w-5 h-5 text-gray-500" />}
                    color="#10B981"
                    yAxisWidth={200}
                />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <CustomBarChart
                    data={razonNoCambioStats.slice(0, 10)}
                    title={`¿Por qué no has cambiado tu servicio actual de telefonía por ${brandName}?`}
                    xKey="percent"
                    yKey="name"
                    icon={<XCircle className="w-5 h-5 text-gray-500" />}
                    color="#EF4444"
                    yAxisWidth={250}
                />

                <VerticalBarChart
                    data={ciudadStats.slice(0, 8)}
                    title="Distribución Geográfica (Top 8)"
                    xKey="name"
                    yKey="percent"
                    icon={<PhoneCall className="w-5 h-5 text-gray-500" />}
                    color="#00338D"
                />
            </div>

        </div>
    );
};
