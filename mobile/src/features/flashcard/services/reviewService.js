import apiClient from '../../../lib/apiClient';

function normalizeReviewError(error) {
  const msg = String(error?.message || '').toLowerCase();
  if (msg.includes('network') || msg.includes('timeout') || msg.includes('econnrefused')) {
    throw new Error(
      'Không kết nối được máy chủ ôn tập. Kiểm tra lại EXPO_PUBLIC_API_URL và mạng Wi-Fi.'
    );
  }
  throw error;
}

export async function fetchDueReviews(limit = 20) {
  try {
    const response = await apiClient.get('/reviews/due', { params: { limit } });
    return response.data || [];
  } catch (error) {
    return normalizeReviewError(error);
  }
}

export async function submitReviewResult(vocabId, quality) {
  try {
    const response = await apiClient.post('/reviews/submit', {
      vocabId,
      quality,
    });
    return response.data;
  } catch (error) {
    return normalizeReviewError(error);
  }
}
