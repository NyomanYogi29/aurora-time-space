import { PaymentStatus, prisma, type Prisma } from "@aurora/database";
import { env } from "@aurora/env";

type DbClient = Prisma.TransactionClient | typeof prisma;

export interface CreateMidtransTransactionInput {
  bookingId: string;
  bookingCode: string;
  grandTotal: number;
  spaceName: string;
  slotCount: number;
  pricePerHour: number;
  additionalItems: Array<{
    additionalItemId: string;
    itemName: string;
    unitPrice: number;
    pricingUnit: "PER_HOUR" | "PER_BOOKING";
    quantity: number;
    subtotal: number;
  }>;
  customer: {
    name: string;
    email: string;
    phoneNumber?: string | null;
  };
}

interface MidtransSnapResponse {
  token?: string;
  redirect_url?: string;
  error_messages?: string[];
}

export const paymentService = {
  async createMidtransTransaction(
    input: CreateMidtransTransactionInput,
    db: DbClient = prisma,
  ) {
    let snapToken: string | null = null;
    let paymentUrl: string | null = null;

    if (env.MIDTRANS_SERVER_KEY) {
      const snapBaseUrl = env.MIDTRANS_IS_PRODUCTION
        ? "https://app.midtrans.com/snap/v1/transactions"
        : "https://app.sandbox.midtrans.com/snap/v1/transactions";

      const authHeader = Buffer.from(`${env.MIDTRANS_SERVER_KEY}:`).toString(
        "base64",
      );

      const itemDetails = [
        {
          id: `SPACE-${input.bookingCode}`,
          price: input.pricePerHour,
          quantity: input.slotCount,
          name: `${input.spaceName} (${input.slotCount} jam)`.slice(0, 50),
        },
        ...input.additionalItems.map((item) => ({
          id: item.additionalItemId.slice(0, 50),
          price: item.subtotal,
          quantity: 1,
          name: `${item.itemName} x${item.quantity}`.slice(0, 50),
        })),
      ];

      const payload = {
        transaction_details: {
          order_id: input.bookingCode,
          gross_amount: input.grandTotal,
        },
        item_details: itemDetails,
        customer_details: {
          first_name: input.customer.name,
          email: input.customer.email,
          ...(input.customer.phoneNumber
            ? { phone: input.customer.phoneNumber }
            : {}),
        },
        expiry: {
          unit: "minutes",
          duration: 15,
        },
        callbacks: {
          finish: `${env.CORS_ORIGIN}/dashboard?payment=success&code=${input.bookingCode}`,
        },
      };

      const response = await fetch(snapBaseUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Basic ${authHeader}`,
        },
        body: JSON.stringify(payload),
      });

      const data = (await response.json()) as MidtransSnapResponse;

      if (!response.ok || !data.token || !data.redirect_url) {
        console.error("[Midtrans Snap Error]", data);
        throw new Error(
          data.error_messages?.join(", ") ||
            "Gagal membuat transaksi pembayaran Midtrans",
        );
      }

      snapToken = data.token;
      paymentUrl = data.redirect_url;
    } else {
      console.warn(
        `[paymentService] MIDTRANS_SERVER_KEY kosong; membuat Payment PENDING tanpa Snap URL untuk ${input.bookingCode}`,
      );
    }

    return db.payment.create({
      data: {
        bookingId: input.bookingId,
        provider: "midtrans",
        externalId: input.bookingCode,
        amount: input.grandTotal,
        status: PaymentStatus.PENDING,
        snapToken,
        paymentUrl,
      },
    });
  },
};
