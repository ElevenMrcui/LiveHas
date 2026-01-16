import { ApiResponse } from '../types';

export const createSuccessResponse = <T>(data: T, message?: string): ApiResponse<T> => {
  return {
    success: true,
    data,
    message,
  };
};

export const createErrorResponse = (message: string, error?: any): ApiResponse<any> => {
  return {
    success: false,
    message,
    error,
  };
};
