import { useState, useEffect } from 'react';
import { parseCSV } from './utils/csvParser';
import { SurveyRecord } from './types';
import { TelephonyAnalysis } from './components/tabs/TelephonyAnalysis';

const EncuestaLaboral = () => {
    const [akiData, setAkiData] = useState<SurveyRecord[]>([]);
    const [maxiData, setMaxiData] = useState<SurveyRecord[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [activeTab, setActiveTab] = useState<'AkiMovil' | 'MaxiPlus'>('AkiMovil');

    useEffect(() => {
        const loadData = async () => {
            try {
                // We use dynamic file finding if possible but since we know the exact filenames
                // from the copy we did (or match by prefix in a real env), we can fetch them.
                // Assuming we have copied the files to public with predictable names or fetching their exact names:
                const akiResponse = await fetch('/wpforms-2051-Encuesta-AkiMovil-Febrero-2026-2026-03-08-18-15-16.csv');
                const maxiResponse = await fetch('/wpforms-2054-Encuesta-MaxiPlus-Febrero-2026-2026-03-08-18-15-05.csv');

                if (!akiResponse.ok || !maxiResponse.ok) {
                    throw new Error('Failed to load CSV files. Ensure they are in the public directory.');
                }

                const akiText = await akiResponse.text();
                const maxiText = await maxiResponse.text();

                setAkiData(parseCSV(akiText));
                setMaxiData(parseCSV(maxiText));
            } catch (err) {
                console.error(err);
                setError("Error cargando los datos. Asegúrate de que los archivos CSV estén en la carpeta 'public'.");
            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, []);

    if (loading) return <div className="min-h-screen flex items-center justify-center text-indigo-600 font-semibold animate-pulse">Cargando datos del estudio...</div>;
    if (error) return <div className="min-h-screen flex items-center justify-center text-red-600 font-bold">{error}</div>;

    return (
        <div className="min-h-screen bg-gray-50 p-6 font-sans">
            <div className="max-w-7xl mx-auto">
                <div className="bg-gradient-to-r from-red-600 to-red-800 rounded-xl p-8 mb-8 shadow-lg flex flex-col items-center gap-4 text-white relative overflow-hidden">
                    <h1 className="text-4xl font-bold italic mb-2 tracking-tight z-10 text-center">Dashboard Servicios Telefonía</h1>
                    <p className="text-red-100 text-lg font-light z-10 text-center">Análisis de Percepción de Akí Móvil y MaxiPlus</p>
                </div>

                <div className="bg-white rounded-xl shadow-xl overflow-hidden min-h-[600px] border border-gray-100">
                    <div className="border-b border-gray-200">
                        <nav className="flex">
                            <button
                                onClick={() => setActiveTab('AkiMovil')}
                                className={`px-8 py-4 text-sm font-medium transition-all duration-200 ${activeTab === 'AkiMovil'
                                    ? 'bg-red-600 text-white shadow-inner'
                                    : 'bg-white text-gray-700 hover:bg-gray-50'
                                    }`}
                            >
                                Akí Móvil
                            </button>
                            <button
                                onClick={() => setActiveTab('MaxiPlus')}
                                className={`px-8 py-4 text-sm font-medium transition-all duration-200 ${activeTab === 'MaxiPlus'
                                    ? 'bg-red-600 text-white shadow-inner'
                                    : 'bg-white text-gray-700 hover:bg-gray-50'
                                    }`}
                            >
                                MaxiPlus
                            </button>
                        </nav>
                    </div>

                    <div className="p-8 bg-gray-50/30">
                        {activeTab === 'AkiMovil' && <TelephonyAnalysis data={akiData} brandName="Akí Móvil" />}
                        {activeTab === 'MaxiPlus' && <TelephonyAnalysis data={maxiData} brandName="MaxiPlus" />}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default EncuestaLaboral;
