import { useQueryClient } from "@tanstack/react-query";
import {
  useListBeneficiaries,
  useCreateBeneficiary,
  useUpdateBeneficiary,
  useDeleteBeneficiary,
  useImportBeneficiaries,
  useListAidItems,
  useCreateAidItem,
  useUpdateAidItem,
  useDeleteAidItem,
  useListDistributionCenters,
  useCreateDistributionCenter,
  useUpdateDistributionCenter,
  useDeleteDistributionCenter,
  useListUsers,
  useCreateUser,
  useUpdateUser,
  useDeleteUser,
  useListDistributions,
  useCreateDistribution,
  useScanCard,
  useGetReportSummary,
  useGetReportDaily,
  useGetReportByCenter,
  useGetReportByItem
} from "@workspace/api-client-react";

// Wrapper hooks to automatically inject invalidation logic

export function useAppBeneficiaries(params = {}) {
  const queryClient = useQueryClient();
  
  const list = useListBeneficiaries(params);
  
  const create = useCreateBeneficiary({
    mutation: {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: ['/api/beneficiaries'] })
    }
  });
  
  const update = useUpdateBeneficiary({
    mutation: {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: ['/api/beneficiaries'] })
    }
  });
  
  const remove = useDeleteBeneficiary({
    mutation: {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: ['/api/beneficiaries'] })
    }
  });

  const importData = useImportBeneficiaries({
    mutation: {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: ['/api/beneficiaries'] })
    }
  });

  return { list, create, update, remove, importData };
}

export function useAppAidItems(params = {}) {
  const queryClient = useQueryClient();
  
  const list = useListAidItems(params);
  const create = useCreateAidItem({
    mutation: { onSuccess: () => queryClient.invalidateQueries({ queryKey: ['/api/aid-items'] }) }
  });
  const update = useUpdateAidItem({
    mutation: { onSuccess: () => queryClient.invalidateQueries({ queryKey: ['/api/aid-items'] }) }
  });
  const remove = useDeleteAidItem({
    mutation: { onSuccess: () => queryClient.invalidateQueries({ queryKey: ['/api/aid-items'] }) }
  });

  return { list, create, update, remove };
}

export function useAppCenters() {
  const queryClient = useQueryClient();
  
  const list = useListDistributionCenters();
  const create = useCreateDistributionCenter({
    mutation: { onSuccess: () => queryClient.invalidateQueries({ queryKey: ['/api/distribution-centers'] }) }
  });
  const update = useUpdateDistributionCenter({
    mutation: { onSuccess: () => queryClient.invalidateQueries({ queryKey: ['/api/distribution-centers'] }) }
  });
  const remove = useDeleteDistributionCenter({
    mutation: { onSuccess: () => queryClient.invalidateQueries({ queryKey: ['/api/distribution-centers'] }) }
  });

  return { list, create, update, remove };
}

export function useAppUsers() {
  const queryClient = useQueryClient();
  
  const list = useListUsers();
  const create = useCreateUser({
    mutation: { onSuccess: () => queryClient.invalidateQueries({ queryKey: ['/api/users'] }) }
  });
  const update = useUpdateUser({
    mutation: { onSuccess: () => queryClient.invalidateQueries({ queryKey: ['/api/users'] }) }
  });
  const remove = useDeleteUser({
    mutation: { onSuccess: () => queryClient.invalidateQueries({ queryKey: ['/api/users'] }) }
  });

  return { list, create, update, remove };
}

export function useAppDistributions(params = {}) {
  const queryClient = useQueryClient();
  
  const list = useListDistributions(params);
  const create = useCreateDistribution({
    mutation: { 
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['/api/distributions'] });
        queryClient.invalidateQueries({ queryKey: ['/api/reports/summary'] });
      } 
    }
  });
  const scan = useScanCard({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['/api/distributions'] });
      }
    }
  });

  return { list, create, scan };
}

export function useAppReports() {
  const summary = useGetReportSummary({});
  const daily = useGetReportDaily({ days: 30 });
  const byCenter = useGetReportByCenter();
  const byItem = useGetReportByItem();

  return { summary, daily, byCenter, byItem };
}
