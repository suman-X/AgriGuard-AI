'use client';

import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import axios from 'axios';
import { ImageUpload } from '@/components/ImageUpload';
import { API_URL } from '@/config';
import { Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function Home() {
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [cropType, setCropType] = useState('');
  const [location, setLocation] = useState('');
  const router = useRouter();

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('image', file);
      formData.append('cropType', cropType || 'Unknown');
      formData.append('location', location || 'Unknown');

      const url = `${API_URL}/analysis/upload`;
      console.log('Uploading to:', url);
      
      try {
        const res = await axios.post(url, formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
          timeout: 30000, // 30 second timeout
        });
        return res.data;
      } catch (err: any) {
        console.error('Upload error details:', err.response?.data || err.message);
        throw err;
      }
    },
    onSuccess: (data) => {
      router.push(`/result/${data.id}`);
    },
    onError: (error: any) => {
      console.error('Upload failed:', error);
      const message = error.response?.data?.error || error.message || 'Failed to upload image. Please try again.';
      alert(message);
    }
  });

  const handleAnalyze = () => {
    if (selectedImage) {
      uploadMutation.mutate(selectedImage);
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md mx-auto space-y-8">
        <div className="text-center">
          <h1 className="text-3xl font-extrabold text-gray-900">Smart Pest Detection</h1>
          <p className="mt-2 text-sm text-gray-600">
            Upload a photo of your plant to detect pests and diseases.
          </p>
        </div>

        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10 space-y-6">
          <ImageUpload
            onImageSelect={setSelectedImage}
            selectedImage={selectedImage}
          />

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Crop Type (Optional)</label>
              <input
                type="text"
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500 sm:text-sm p-2 border"
                placeholder="e.g. Tomato, Corn"
                value={cropType}
                onChange={(e) => setCropType(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Location (City)</label>
              <input
                type="text"
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500 sm:text-sm p-2 border"
                placeholder="e.g. Nairobi"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>

            <button
              onClick={handleAnalyze}
              disabled={!selectedImage || uploadMutation.isPending}
              className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {uploadMutation.isPending ? (
                <>
                  <Loader2 className="animate-spin mr-2 h-4 w-4" />
                  Analyzing...
                </>
              ) : (
                'Analyze Plant'
              )}
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
