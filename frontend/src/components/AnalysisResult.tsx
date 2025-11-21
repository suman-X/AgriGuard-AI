import React from 'react';
import { AlertTriangle, CheckCircle, Droplets, Thermometer } from 'lucide-react';

interface AnalysisResultProps {
    data: {
        diagnosis: {
            label: string;
            confidence: number;
            severity: number;
            symptoms: string[];
            alternatives: { label: string; prob: number }[];
        };
        treatment: {
            summary: string;
            steps: string[];
            chemical_options?: string[];
            organic_options: string[];
            prevention: string[];
        };
        risk: {
            alert: string;
            weather: {
                temp: number;
                humidity: number;
                description: string;
            };
        };
    };
}

export const AnalysisResult: React.FC<AnalysisResultProps> = ({ data }) => {
    const { diagnosis, treatment, risk } = data;

    return (
        <div className="space-y-6 max-w-3xl mx-auto p-4">
            {/* Diagnosis Card */}
            <div className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-100">
                <div className="p-6 bg-green-50 border-b border-green-100">
                    <div className="flex justify-between items-start">
                        <div>
                            <h2 className="text-2xl font-bold text-gray-800">{diagnosis.label}</h2>
                            <p className="text-sm text-gray-500 mt-1">Confidence: {diagnosis.confidence}%</p>
                        </div>
                        <div className={`px-4 py-1 rounded-full text-sm font-bold ${diagnosis.severity > 70 ? 'bg-red-100 text-red-700' :
                                diagnosis.severity > 35 ? 'bg-yellow-100 text-yellow-700' :
                                    'bg-green-100 text-green-700'
                            }`}>
                            Severity: {diagnosis.severity}%
                        </div>
                    </div>
                </div>

                <div className="p-6">
                    <h3 className="font-semibold text-gray-700 mb-2">Symptoms Observed:</h3>
                    <ul className="list-disc list-inside text-gray-600 space-y-1">
                        {diagnosis.symptoms.map((s, i) => (
                            <li key={i}>{s}</li>
                        ))}
                    </ul>
                </div>
            </div>

            {/* Risk Alert */}
            <div className="bg-blue-50 rounded-xl p-4 border border-blue-100 flex items-center gap-4">
                <div className="bg-blue-100 p-3 rounded-full">
                    <AlertTriangle className="text-blue-600" />
                </div>
                <div>
                    <h3 className="font-bold text-blue-800">Weather Risk Alert</h3>
                    <p className="text-blue-700">{risk.alert}</p>
                    <div className="flex gap-4 mt-1 text-sm text-blue-600">
                        <span className="flex items-center gap-1"><Thermometer size={14} /> {risk.weather.temp}°C</span>
                        <span className="flex items-center gap-1"><Droplets size={14} /> {risk.weather.humidity}% Humidity</span>
                    </div>
                </div>
            </div>

            {/* Treatment Plan */}
            <div className="bg-white rounded-xl shadow-md p-6 border border-gray-100">
                <h3 className="text-xl font-bold text-gray-800 mb-4">Recommended Treatment</h3>

                <div className="space-y-6">
                    <div>
                        <h4 className="font-semibold text-green-700 mb-2 flex items-center gap-2">
                            <CheckCircle size={18} /> Organic Options
                        </h4>
                        <ul className="list-disc list-inside text-gray-600 space-y-1 pl-2">
                            {treatment.organic_options.map((op, i) => (
                                <li key={i}>{op}</li>
                            ))}
                        </ul>
                    </div>

                    {treatment.chemical_options && treatment.chemical_options.length > 0 && (
                        <div>
                            <h4 className="font-semibold text-orange-700 mb-2 flex items-center gap-2">
                                <AlertTriangle size={18} /> Chemical Options (Use with Caution)
                            </h4>
                            <ul className="list-disc list-inside text-gray-600 space-y-1 pl-2">
                                {treatment.chemical_options.map((op, i) => (
                                    <li key={i}>{op}</li>
                                ))}
                            </ul>
                        </div>
                    )}

                    <div>
                        <h4 className="font-semibold text-gray-700 mb-2">Prevention</h4>
                        <ul className="list-disc list-inside text-gray-600 space-y-1 pl-2">
                            {treatment.prevention.map((p, i) => (
                                <li key={i}>{p}</li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
};
