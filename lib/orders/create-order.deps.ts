import { prisma } from '@/lib/prisma';
import { getCurrentUserFromRequest } from '@/lib/session';
import { requireUserFromRequest } from '@/lib/rbac';
import { createMoMoPayment } from '@/lib/payment/momo';
import { createVNPayPayment } from '@/lib/payment/vnpay';
import { dispatchNotificationEvent } from '@/lib/notifications/dispatcher';
import { getMembershipRulesConfig } from '@/lib/membership/rules';
import { getDeliverySettings as fetchDeliverySettings } from '@/lib/delivery-settings';
import { applyCouponLifecycleForOrderStatus, reserveCouponRedemption } from '@/lib/incentives/redemption-lifecycle';
import { cancelOrderAndRestoreStock, decrementStock } from '@/lib/orders/stock';
import { Prisma } from '@prisma/client';
import type { PaymentMethod } from '@/types/api.types';
import { type CreateOrderRouteDeps, type OrderReadModel, type GetOrdersRouteDeps } from '@/lib/orders/create-order.types';

export const createOrderDeps: CreateOrderRouteDeps = {
  getCurrentUser: (request) =>
    request ? getCurrentUserFromRequest(request) : Promise.resolve(null),
  findProducts: (productIds) =>
    prisma.product
      .findMany({
        where: { id: { in: productIds }, isActive: true },
        select: {
          id: true,
          name: true,
          price: true,
          stock: true,
          trackStock: true,
          categories: {
            select: {
              categoryId: true,
            },
          },
        },
      })
      .then((products) =>
        products.map((product) => ({
          id: product.id,
          name: product.name,
          price: Number(product.price),
          stock: product.stock,
          trackStock: product.trackStock,
          categoryIds: product.categories.map((category) => category.categoryId),
        })),
      ),
  findVariants: (variantIds) =>
    prisma.productVariant
      .findMany({
        where: { id: { in: variantIds } },
        select: {
          id: true,
          productId: true,
          name: true,
          price: true,
          stock: true,
        },
      })
      .then((variants) =>
        variants.map((variant) => ({
          id: variant.id,
          productId: variant.productId,
          name: variant.name,
          price: Number(variant.price),
          stock: variant.stock,
        })),
      ),
  findUserAddress: (userId, addressId) =>
    prisma.address.findFirst({
      where: { id: addressId, userId },
      select: {
        street: true,
        ward: true,
        district: true,
        province: true,
      },
    }),
  findIncentiveByCode: async (code) => {
    const coupon = await prisma.coupon.findUnique({
      where: { code },
      select: {
        id: true,
        code: true,
        sourceType: true,
        type: true,
        value: true,
        minOrder: true,
        maxDiscount: true,
        usageLimit: true,
        perUserLimit: true,
        scopeProductIds: true,
        scopeCategoryIds: true,
        startAt: true,
        endAt: true,
        isActive: true,
        assignments: {
          where: { isActive: true },
          select: {
            userId: true,
            targetSegment: true,
            isActive: true,
            expiresAt: true,
          },
        },
      },
    });

    if (!coupon) return null;

    return {
      ...coupon,
      sourceType: coupon.sourceType as 'PUBLIC' | 'TARGETED' | 'TRIGGERED',
      type: coupon.type as 'PERCENTAGE' | 'FIXED',
      assignments: coupon.assignments.map((assignment) => ({
        userId: assignment.userId,
        targetSegment: assignment.targetSegment as 'SILVER' | 'GOLD' | 'PLATINUM' | null,
        isActive: assignment.isActive,
        expiresAt: assignment.expiresAt,
      })),
    };
  },
  countUserCommittedIncentiveUsage: (couponId, userId) =>
    prisma.couponRedemption.count({
      where: {
        couponId,
        userId,
        state: { in: ['RESERVED', 'COMMITTED'] },
      },
    }),
  now: () => new Date(),
  createOrderWithItems: (args) =>
    prisma.$transaction(
      async (tx) => {
        await decrementStock(tx, args.stockDecrements);

        const created = await tx.order.create({
          data: {
            orderNumber: args.orderNumber,
            userId: args.userId,
            customerName: args.customerName,
            customerPhone: args.customerPhone,
            customerEmail: args.customerEmail,
            customerAddress: args.customerAddress,
            pickupDate: args.pickupDate,
            subtotal: args.subtotal,
            deliveryFee: args.deliveryFee,
            discount: args.discount,
            total: args.total,
            paymentMethod: args.paymentMethod as never,
            idempotencyKey: args.idempotencyKey,
            status: 'PENDING',
            orderItems: {
              create: args.orderItems,
            },
          },
          include: {
            orderItems: true,
          },
        });
        const incentivesToReserve =
          args.appliedIncentives ??
          (args.appliedIncentive ? [args.appliedIncentive] : []);
        for (const incentive of incentivesToReserve) {
          await reserveCouponRedemption({
            tx,
            couponId: incentive.couponId,
            couponCode: incentive.code,
            usageLimit: incentive.usageLimit,
            perUserLimit: incentive.perUserLimit,
            orderId: created.id,
            userId: args.userId,
            customerPhone: args.customerPhone,
            reservedDiscount: incentive.discount,
          });
        }

        const rawItems = (created as { orderItems?: Array<{ productId: string; name: string; price: unknown; quantity: number; subtotal: unknown }> }).orderItems || [];
        return {
          id: created.id,
          orderNumber: created.orderNumber,
          orderItems: rawItems.map((item) => ({
            productId: item.productId,
            name: item.name,
            price: Number(item.price),
            quantity: item.quantity,
            subtotal: Number(item.subtotal),
          })),
        };
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    ),
  createPaymentRecord: async ({ orderId, provider, amount }) => {
    await prisma.payment.create({
      data: {
        orderId,
        provider,
        amount,
        status: 'PENDING',
      },
    });
  },
  handlePaymentInitFailure: async ({ orderId, provider, reason }) => {
    await prisma.$transaction(async (tx) => {
      await tx.payment.updateMany({
        where: {
          orderId,
          provider,
          status: 'PENDING',
        },
        data: {
          status: 'FAILED',
        },
      });

      await cancelOrderAndRestoreStock(tx, orderId);

      await applyCouponLifecycleForOrderStatus({
        orderId,
        status: 'CANCELLED',
        reason,
        tx,
      });
    });
  },
  createMoMoPayment,
  createVNPayPayment,
  dispatchNotificationEvent,
  getAppUrl: () => process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
  getMembershipConfig: getMembershipRulesConfig,
  getDeliverySettings: fetchDeliverySettings,
  findOrderByIdempotencyKey: async (key) => {
    const order = await prisma.order.findUnique({
      where: { idempotencyKey: key },
      select: {
        id: true,
        orderNumber: true,
        userId: true,
        status: true,
        paymentMethod: true,
        total: true,
        orderItems: {
          select: {
            productId: true,
            name: true,
            price: true,
            quantity: true,
            subtotal: true,
          },
        },
        payment: { select: { status: true, payUrl: true } },
      },
    });
    if (!order) return null;
    return {
      ...order,
      paymentMethod: order.paymentMethod as PaymentMethod | null,
      total: Number(order.total),
      orderItems: order.orderItems.map((item) => ({
        ...item,
        price: Number(item.price),
        subtotal: Number(item.subtotal),
      })),
    };
  },
  savePaymentUrl: async ({ orderId, payUrl }) => {
    await prisma.payment.update({ where: { orderId }, data: { payUrl } });
  },
};

export const getOrdersDeps: GetOrdersRouteDeps = {
  getCurrentUser: requireUserFromRequest,
  findOrdersByUserId: async (userId, { skip, take }) =>
    prisma.order.findMany({
      where: {
        userId,
      },
      skip,
      take,
      include: {
        orderItems: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                price: true,
                images: {
                  select: { url: true, isPrimary: true },
                  where: { isPrimary: true },
                  take: 1,
                },
              },
            },
          },
        },
        payment: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    }) as Promise<OrderReadModel[]>,
  countOrdersByUserId: (userId) => prisma.order.count({ where: { userId } }),
};

