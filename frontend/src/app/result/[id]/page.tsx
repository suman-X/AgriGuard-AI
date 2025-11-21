'use client';

import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { API_URL } from '@/config';
import { AnalysisResult } from '@/components/AnalysisResult';
import { Loader2 } from 'lucide-react';
import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function ResultPage() {
    const params = useParams();
    const id = params?.id as string;
    const [isPolling, setIsPolling] = useState(true);

    const { data, error, isLoading } = useQuery({
        queryKey: ['analysis', id],
        queryFn: async () => {
            const res = await axios.get(`${API_URL}/analysis/result/${id}`);
            return res.data;
        },
        refetchInterval: (query) => {
            const status = query.state.data?.status;
            return status === 'completed' || status === 'failed' ? false : 2000;
        },
        enabled: !!id,
    });

    if (isLoading) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
                <Loader2 className="h-12 w-12 text-green-600 animate-spin mb-4" />
                <h2 className="text-xl font-semibold text-gray-700">Analyzing your plant...</h2>
                <p className="text-gray-500">This may take a few seconds.</p>
            </div>
        );
    }

    if (error || data?.status === 'failed') {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-red-600 mb-2">Analysis Failed</h2>
                    <p className="text-gray-600">{data?.result?.error || 'Something went wrong. Please try again.'}</p>
                </div>
            </div>
        );
    }

    if (data?.status === 'completed' && data.result) {
        return (
            <div className="min-h-screen bg-gray-50 py-8">
                <AnalysisResult data={data.result} />
            </div>
        );
    }

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
            <Loader2 className="h-12 w-12 text-green-600 animate-spin mb-4" />
            <h2 className="text-xl font-semibold text-gray-700">Processing...</h2>
        </div>
    );
}
