import axios, { type AxiosError, type AxiosRequestConfig } from "axios";
import { clientEnv } from "@aurora/env/client";
import type { ApiErrorResponse, ApiSuccessResponse } from "@aurora/types";
import { ApiClientError } from "./errors";

export const apiClient = axios.create({
  baseURL: clientEnv.NEXT_PUBLIC_API_URL,
  timeout: 15_000,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ message?: string }>) => {
    const message =
      error.response?.data?.message ??
      error.message ??
      "Terjadi kesalahan jaringan atau server.";
    return Promise.reject(new Error(message));
  },
);

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiErrorResponse>) => {
    const payload = error.response?.data;
    const message =
      payload?.message ??
      error?.message ??
      "Terjadi kesalahan jaringan atau server";

    return Promise.reject(
      new ApiClientError(
        message,
        error.response?.status,
        payload?.code,
        payload?.errors,
      ),
    );
  },
);

export const api = {
  async get<T>(
    url: string,
    config?: AxiosRequestConfig,
  ): Promise<ApiSuccessResponse<T>> {
    const response = await apiClient.get<ApiSuccessResponse<T>>(url, config);
    return response.data;
  },
  async post<T>(
    url: string,
    data?: unknown,
    config?: AxiosRequestConfig,
  ): Promise<ApiSuccessResponse<T>> {
    const response = await apiClient.post<ApiSuccessResponse<T>>(
      url,
      data,
      config,
    );
    return response.data;
  },
  async put<T>(
    url: string,
    data?: unknown,
    config?: AxiosRequestConfig,
  ): Promise<ApiSuccessResponse<T>> {
    const response = await apiClient.put<ApiSuccessResponse<T>>(
      url,
      data,
      config,
    );
    return response.data;
  },
  async patch<T>(
    url: string,
    data?: unknown,
    config?: AxiosRequestConfig,
  ): Promise<ApiSuccessResponse<T>> {
    const response = await apiClient.patch<ApiSuccessResponse<T>>(
      url,
      data,
      config,
    );
    return response.data;
  },
  async delete<T>(
    url: string,
    config?: AxiosRequestConfig,
  ): Promise<ApiSuccessResponse<T>> {
    const response = await apiClient.delete<ApiSuccessResponse<T>>(url, config);
    return response.data;
  },
};
