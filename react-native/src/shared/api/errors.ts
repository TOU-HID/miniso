import { isAxiosError } from 'axios';
import { ApiErrorBody } from '@/shared/api/types';

export function getApiErrorMessage(error: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (isAxiosError<ApiErrorBody>(error)) {
    if (error.response?.data?.error?.message) {
      return error.response.data.error.message;
    }
    if (error.message === 'Network Error') {
      return 'Could not reach the server. Check your connection and try again.';
    }
  }
  return fallback;
}
