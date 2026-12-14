'use client';

import { useState } from 'react';
import { useCart, type MemberLevel } from '@/lib/cart-store';
import { useOrders, usePrepareReorder } from '@/hooks/use-orders';
import { useLogout, useUpdateProfile } from '@/hooks/use-auth';
import { useAuth } from '@/providers/auth-provider';
import { ApiError } from '@/lib/api/client';

import ProfileGuestView from './profile/ProfileGuestView';
import ProfileHero from './profile/ProfileHero';
import ProfileSettingsCard from './profile/ProfileSettingsCard';
import SavedAddressesSection from './profile/SavedAddressesSection';
import MembershipBenefitsCard from './profile/MembershipBenefitsCard';
import PointsHistoryCard from './profile/PointsHistoryCard';
import OrderHistoryCard from './profile/OrderHistoryCard';
import type { ReorderFeedbackState } from './profile/constants';

export default function ProfileScreen() {
  const { replaceCart } = useCart();
  const { user: authUser, isAuthenticated, logout: clearAuthUser, setUser } = useAuth();
  const {
    data: ordersData,
    isLoading: ordersLoading,
    isError: ordersError,
    hasNextPage: hasMoreOrders,
    fetchNextPage: fetchMoreOrders,
    isFetchingNextPage: isFetchingMoreOrders,
  } = useOrders({
    enabled: !!authUser,
  });
  const orders = ordersData || [];
  const { mutate: logout } = useLogout();
  const { mutateAsync: prepareReorder, isPending: isPreparingReorder } =
    usePrepareReorder();
  const { mutate: updateProfile, isPending: isUpdatingProfile } =
    useUpdateProfile();
  const [draftProfile, setDraftProfile] = useState<{
    name: string;
    phone: string;
  } | null>(null);
  const [activeReorderOrderId, setActiveReorderOrderId] = useState<
    string | null
  >(null);
  const [reorderFeedback, setReorderFeedback] =
    useState<ReorderFeedbackState | null>(null);

  // Logout handler
  const handleLogout = () => {
    // Clear user from auth provider first
    clearAuthUser();
    // Then call API logout
    logout();
  };

  if (!authUser) {
    return <ProfileGuestView />;
  }

  const levelConfig: Record<
    MemberLevel,
    { bg: string; text: string; border: string; barColor: string }
  > = {
    silver: {
      bg: 'from-slate-100 to-slate-50',
      text: 'text-slate-700',
      border: 'border-slate-200',
      barColor: 'bg-slate-400',
    },
    gold: {
      bg: 'from-amber-50 to-yellow-50',
      text: 'text-amber-800',
      border: 'border-amber-200',
      barColor: 'bg-amber-400',
    },
    platinum: {
      bg: 'from-rose-50 to-pink-50',
      text: 'text-rose-800',
      border: 'border-rose-200',
      barColor: 'bg-rose-400',
    },
  };
  const userLevel = (authUser.memberLevel?.toLowerCase() as MemberLevel) || 'silver';
  const displayName = authUser.name || authUser.email;
  const userPoints = authUser.points || 0;
  const lc = levelConfig[userLevel];
  const isEditingProfile = draftProfile !== null;
  const profileName = draftProfile?.name ?? (authUser.name ?? '');
  const profilePhone = draftProfile?.phone ?? (authUser.phone ?? '');

  const handleSaveProfile = () => {
    updateProfile(
      {
        name: profileName,
        phone: profilePhone,
      },
      {
        onSuccess: (updatedUser) => {
          setUser(updatedUser);
          setDraftProfile(null);
        },
      },
    );
  };

  const handleReorder = async (orderId: string) => {
    setActiveReorderOrderId(orderId);
    setReorderFeedback(null);

    try {
      const result = await prepareReorder({ orderId });
      replaceCart(
        result.items.map((item) => ({
          id: `${item.productId}:${item.variantId ?? 'default'}`,
          productId: item.productId,
          name: item.name,
          price: item.price,
          image: item.image,
          type: item.type,
          variantId: item.variantId ?? undefined,
          variantName: item.variantName ?? undefined,
          quantity: item.quantity,
        })),
      );

      const addedUnits = result.items.reduce((sum, item) => sum + item.quantity, 0);
      const baseMessage =
        addedUnits > 0
          ? `Đã thêm ${addedUnits} món vào giỏ từ đơn #${result.sourceOrderNumber}.`
          : `Không thể thêm món nào từ đơn #${result.sourceOrderNumber} vào giỏ.`;

      const tone: ReorderFeedbackState['tone'] = result.items.length
        ? result.unavailableItems.length
          ? 'warning'
          : 'success'
        : 'warning';
      const message = result.unavailableItems.length
        ? `${baseMessage} ${result.unavailableItems.length} món cần bạn xem lại bên dưới.`
        : baseMessage;

      setReorderFeedback({
        orderId,
        tone,
        message,
        unavailableItems: result.unavailableItems,
        hasPreparedItems: result.items.length > 0,
      });
    } catch (error) {
      const message =
        error instanceof ApiError && error.data?.error
          ? error.data.error
          : 'Không thể chuẩn bị đặt lại đơn lúc này. Vui lòng thử lại.';

      setReorderFeedback({
        orderId,
        tone: 'danger',
        message,
        unavailableItems: [],
        hasPreparedItems: false,
      });
    } finally {
      setActiveReorderOrderId(null);
    }
  };

  return (
    <div className='bg-background'>
      {/* Hero */}
      <ProfileHero
        lc={lc}
        displayName={displayName}
        userLevel={userLevel}
        userPoints={userPoints}
        handleLogout={handleLogout}
      />

      <div className='max-w-7xl mx-auto px-6 lg:px-8 py-10 grid grid-cols-1 lg:grid-cols-3 gap-8'>
        {/* Left col: Membership benefits */}
        <div className='lg:col-span-1 space-y-6'>
          <ProfileSettingsCard
            authUser={authUser}
            isEditingProfile={isEditingProfile}
            profileName={profileName}
            profilePhone={profilePhone}
            userPoints={userPoints}
            isUpdatingProfile={isUpdatingProfile}
            setDraftProfile={setDraftProfile}
            handleSaveProfile={handleSaveProfile}
          />

          {isAuthenticated ? <SavedAddressesSection /> : null}

          <MembershipBenefitsCard userLevel={userLevel} />

          {/* Points history */}
          <PointsHistoryCard />
        </div>

        {/* Right col: Order history */}
        <div className='lg:col-span-2'>
          <OrderHistoryCard
            orders={orders}
            ordersLoading={ordersLoading}
            ordersError={ordersError}
            hasMoreOrders={hasMoreOrders}
            fetchMoreOrders={fetchMoreOrders}
            isFetchingMoreOrders={isFetchingMoreOrders}
            reorderFeedback={reorderFeedback}
            isPreparingReorder={isPreparingReorder}
            activeReorderOrderId={activeReorderOrderId}
            handleReorder={handleReorder}
          />
        </div>
      </div>
    </div>
  );
}
