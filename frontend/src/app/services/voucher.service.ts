import { inject, Injectable } from '@angular/core';
import {
  Firestore,
  collection,
  doc,
  updateDoc,
  setDoc,
  collectionData,
  query,
  where
} from '@angular/fire/firestore';
import { Observable } from 'rxjs';
import { BookingService } from './booking.service';
import { Voucher } from '../models';

@Injectable({ providedIn: 'root' })
export class VoucherService {
  private firestore = inject(Firestore);
  private bookingService = inject(BookingService);
  private col = collection(this.firestore, 'Vouchers');

  getByCustomer(customerId: string): Observable<Voucher[]> {
    const q = query(this.col, where('customerId', '==', customerId));
    return collectionData(q, { idField: 'id' }) as Observable<Voucher[]>;
  }

  getActiveByCustomer(customerId: string): Observable<Voucher[]> {
    const q = query(
      this.col,
      where('customerId', '==', customerId),
      where('status', '==', 'active')
    );

    return collectionData(q, { idField: 'id' }) as Observable<Voucher[]>;
  }

  async redeemVoucher(voucherId: string, bookingId: string): Promise<void> {
    await updateDoc(doc(this.firestore, 'Vouchers', voucherId), {
      status: 'redeemed',
      redeemedAt: new Date(),
      bookingId
    });
  }

  async issueVouchersForCancelledFlight(
    flightId: string,
    expiresAt: Date | null = null
  ): Promise<void> {
    const bookings = await this.bookingService.getByFlightOnce(flightId);

    for (const booking of bookings) {
      if (booking.voucherIssued) continue;

      const voucherId = `${flightId}_${booking.customerId}_cancelled`;

      const voucher: Omit<Voucher, 'id'> = {
        bookingId: booking.id,
        customerId: booking.customerId,
        flightId: booking.flightId,
        code: this.generateVoucherCode(flightId, booking.customerId),
        amount: booking.totalPrice / 2,
        status: 'active',
        reason: 'flight_cancelled',
        issuedAt: new Date(),
        expiresAt,
        redeemedAt: null
      };

      await setDoc(doc(this.firestore, 'Vouchers', voucherId), voucher);

      await this.bookingService.update(booking.id, {
        voucherIssued: true,
        status: 'cancelled'
      });
    }
  }

  private generateVoucherCode(flightId: string, customerId: string): string {
    const customerPart = customerId.slice(-6).toUpperCase();
    return `MINER-${flightId}-${customerPart}`;
  }
}