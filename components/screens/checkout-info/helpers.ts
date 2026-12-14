import { useAuth } from '@/providers/auth-provider';
import type { Address } from '@/types/api.types';


// CheckoutInfoScreen is also rendered by legacy component tests without
// AuthProvider mounted; treat a missing provider as "not authenticated"
// instead of crashing the whole checkout screen.
export function useOptionalAuth() {
  try {
    return useAuth();
  } catch {
    return null;
  }
}

export function addressToOneLine(address: Address): string {
  return [address.street, address.ward, address.district, address.province].join(
    ', ',
  );
}
