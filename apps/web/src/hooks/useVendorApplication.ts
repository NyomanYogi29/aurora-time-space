"use client";

import type { SubmitVendorApplicationRequest } from "@aurora/types";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { vendorApplicationService } from "@/service/vendorApplication.service";

export const VENDOR_APPLICATION_QUERY_KEY = ["vendor-application", "me"] as const;

export function useMyVendorApplication(enabled = true) {
  return useQuery({
    queryKey: VENDOR_APPLICATION_QUERY_KEY,
    queryFn: () => vendorApplicationService.getMyApplication(),
    enabled,
    refetchInterval: (query) =>
      query.state.data?.status === "PENDING" ? 15_000 : false,
  });
}

export function useSubmitVendorApplication() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: SubmitVendorApplicationRequest) =>
      vendorApplicationService.submitApplication(payload),
    onSuccess: (data) => {
      queryClient.setQueryData(VENDOR_APPLICATION_QUERY_KEY, data);
    },
  });
}
