import { createHash } from "node:crypto";
import { BookingStatus, PaymentStatus } from "../../packages/database/src";
import { env } from "../../packages/env/src";
import { afterEach, describe, expect, it, spyOn } from "bun:test";
import { dbTransaction } from "../../apps/backend/src/lib/dbTransaction";
import { ApiError } from "../../apps/backend/src/lib/errors";
import { paymentRepository } from "../../apps/backend/src/repository/payment.repository";
import { paymentService } from "../../apps/backend/src/service/payment.service";

describe("paymentService — Midtrans signature & webhook", () => {
  const spies: Array<{ mockRestore: () => void }> = [];

  afterEach(() => {
    while (spies.length > 0) {
      spies.pop()?.mockRestore();
    }
  });

  it("verifyMidtransSignature rejects mismatched or invalid-length signatures", () => {
    expect(
      paymentService.verifyMidtransSignature({
        order_id: "ATS-001",
        status_code: "200",
        gross_amount: "150000.00",
        signature_key: "short",
      }),
    ).toBe(false);

    if (env.MIDTRANS_SERVER_KEY) {
      const validSig = createHash("sha512")
        .update(`ATS-001200150000.00${env.MIDTRANS_SERVER_KEY}`)
        .digest("hex");

      expect(
        paymentService.verifyMidtransSignature({
          order_id: "ATS-001",
          status_code: "200",
          gross_amount: "150000.00",
          signature_key: validSig,
        }),
      ).toBe(true);
    }
  });

  it("handleMidtransWebhook throws 401 INVALID_SIGNATURE when signature is invalid", async () => {
    spies.push(
      spyOn(paymentService, "verifyMidtransSignature").mockReturnValue(false),
    );

    await expect(
      paymentService.handleMidtransWebhook({
        order_id: "ATS-001",
        status_code: "200",
        gross_amount: "150000.00",
        transaction_status: "settlement",
        signature_key: "invalid",
      }),
    ).rejects.toMatchObject({
      status: 401,
      code: "INVALID_SIGNATURE",
    } satisfies Partial<ApiError>);
  });

  it("handleMidtransWebhook maps settlement to CONFIRMED + PAID", async () => {
    spies.push(
      spyOn(paymentService, "verifyMidtransSignature").mockReturnValue(true),
    );
    spies.push(
      spyOn(dbTransaction, "run").mockImplementation(
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        async (fn: any) => fn({} as never),
      ),
    );

    const mockBooking = {
      id: "booking_1",
      bookingCode: "ATS-001",
      userId: "user_1",
      spaceId: "space_1",
      bookingDate: new Date("2026-12-20T00:00:00.000Z"),
      grandTotal: 150000,
      status: BookingStatus.PENDING_PAYMENT,
      slots: [{ startTime: "09:00", endTime: "10:00" }],
      user: { name: "Budi", email: "budi@example.com", phoneNumber: null },
      space: {
        name: "Studio A",
        venue: { name: "Aurora Hub", address: "Jl. Raya", city: "Denpasar" },
      },
      payment: {
        id: "pay_1",
        status: PaymentStatus.PENDING,
        amount: 150000,
        paidAt: null,
        paymentType: null,
        snapToken: "snap_1",
        paymentUrl: "https://snap.test",
      },
    };

    spies.push(
      spyOn(paymentRepository, "findBookingByCode").mockResolvedValue(
        mockBooking as never,
      ),
    );

    const updateSpy = spyOn(
      paymentRepository,
      "updateBookingAndPaymentStatus",
    ).mockResolvedValue(undefined as never);
    spies.push(updateSpy);

    spies.push(
      spyOn(
        paymentRepository,
        "findLatestConversationForBooking",
      ).mockResolvedValue(null),
    );

    const result = await paymentService.handleMidtransWebhook({
      order_id: "ATS-001",
      status_code: "200",
      gross_amount: "150000.00",
      transaction_status: "settlement",
      payment_type: "qris",
      signature_key: "valid_sig",
    });

    expect(updateSpy).toHaveBeenCalledTimes(1);
    const updateArg = updateSpy.mock.calls[0]?.[0];
    expect(updateArg?.bookingStatus).toBe(BookingStatus.CONFIRMED);
    expect(updateArg?.paymentStatus).toBe(PaymentStatus.PAID);
    expect(result.bookingStatus).toBe(BookingStatus.CONFIRMED);
    expect(result.paymentStatus).toBe(PaymentStatus.PAID);
  });

  it("applyMidtransNotification is idempotent when already PAID & CONFIRMED", async () => {
    spies.push(
      spyOn(dbTransaction, "run").mockImplementation(
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        async (fn: any) => fn({} as never),
      ),
    );

    const paidAt = new Date("2026-12-15T10:00:00.000Z");
    spies.push(
      spyOn(paymentRepository, "findBookingByCode").mockResolvedValue({
        id: "booking_1",
        bookingCode: "ATS-001",
        userId: "user_1",
        spaceId: "space_1",
        bookingDate: new Date("2026-12-20T00:00:00.000Z"),
        grandTotal: 150000,
        status: BookingStatus.CONFIRMED,
        slots: [{ startTime: "09:00", endTime: "10:00" }],
        user: { name: "Budi", email: "budi@example.com", phoneNumber: null },
        space: {
          name: "Studio A",
          venue: { name: "Aurora Hub", address: "Jl. Raya", city: "Denpasar" },
        },
        payment: {
          id: "pay_1",
          status: PaymentStatus.PAID,
          amount: 150000,
          paidAt,
          paymentType: "qris",
          snapToken: "snap_1",
          paymentUrl: "https://snap.test",
        },
      } as never),
    );

    const updateSpy = spyOn(
      paymentRepository,
      "updateBookingAndPaymentStatus",
    ).mockResolvedValue(undefined as never);
    spies.push(updateSpy);

    const res = await paymentService.applyMidtransNotification({
      order_id: "ATS-001",
      status_code: "200",
      gross_amount: "150000.00",
      transaction_status: "settlement",
    });

    expect(updateSpy).not.toHaveBeenCalled();
    expect(res.bookingStatus).toBe(BookingStatus.CONFIRMED);
    expect(res.paymentStatus).toBe(PaymentStatus.PAID);
  });
});
