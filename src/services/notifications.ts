import { OrderRecord, ReservationRecord, SiteSettings } from '../types';

/**
 * Free Email Notification using Web3Forms (https://web3forms.com/ — 100% Free, no backend required).
 * If no Web3Forms access key is set yet, returns graceful status while WhatsApp still works immediately.
 */
export async function sendOrderEmailNotification(
  order: OrderRecord,
  settings: SiteSettings
): Promise<{ sent: boolean; message: string }> {
  if (!settings.web3FormsKey) {
    return {
      sent: false,
      message: 'Web3Forms key not set yet — add your free key in Admin -> Settings to activate automatic emails.',
    };
  }

  const itemsText = order.items
    .map((item) => `• ${item.name} × ${item.quantity} (৳${(item.priceBDT * item.quantity).toLocaleString()})`)
    .join('\n');

  const isCash = order.paymentMethod === 'Cash (Dine-In)';

  try {
    const res = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        access_key: settings.web3FormsKey,
        subject: isCash
          ? `🍽️ New Dine-In Cash Order ${order.orderNumber} — ৳${order.totalBDT.toLocaleString()}`
          : `🔥 New Order ${order.orderNumber} — ৳${order.totalBDT.toLocaleString()} (bKash TrxID: ${order.bkashTrxId})`,
        from_name: `${settings.restaurantName} Online Orders`,
        replyto: order.customerEmail,
        message: [
          `ORDER #${order.orderNumber}`,
          `Customer: ${order.customerName}`,
          `Phone: ${order.customerPhone}`,
          `Email: ${order.customerEmail}`,
          `Type: ${order.orderType}`,
          `Address: ${order.deliveryAddress}`,
          '',
          'ITEMS:',
          itemsText,
          '',
          `Subtotal: ৳${order.subtotalBDT.toLocaleString()}`,
          `VAT: ৳${order.vatBDT.toLocaleString()}`,
          `TOTAL PAYABLE: ৳${order.totalBDT.toLocaleString()}`,
          '',
          isCash
            ? `Payment: Pay Cash at Restaurant (Dine-In)`
            : `Payment: bKash Send Money\nSender bKash: ${order.bkashSenderNumber}\nbKash TrxID: ${order.bkashTrxId}`,
          order.notes ? `Notes: ${order.notes}` : '',
        ]
          .filter(Boolean)
          .join('\n'),
      }),
    });

    const data = await res.json();
    return {
      sent: Boolean(data.success),
      message: data.success ? 'Email notification sent!' : data.message || 'Email delivery failed.',
    };
  } catch {
    return { sent: false, message: 'Network error sending email notification.' };
  }
}

export async function sendReservationEmailNotification(
  reservation: ReservationRecord,
  settings: SiteSettings
): Promise<{ sent: boolean; message: string }> {
  if (!settings.web3FormsKey) {
    return {
      sent: false,
      message: 'Web3Forms key not set yet — add your free key in Admin -> Settings for email alerts.',
    };
  }

  try {
    const res = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        access_key: settings.web3FormsKey,
        subject: `🥢 Table Booking ${reservation.bookingCode} — ${reservation.guests} Guests on ${reservation.date}`,
        from_name: `${settings.restaurantName} Reservations`,
        replyto: reservation.guestEmail,
        message: [
          `BOOKING CODE: ${reservation.bookingCode}`,
          `Guest: ${reservation.guestName}`,
          `Phone: ${reservation.guestPhone}`,
          `Email: ${reservation.guestEmail}`,
          `Date: ${reservation.date} at ${reservation.timeSlot}`,
          `Guests: ${reservation.guests}`,
          `Seating Zone: ${reservation.seatingZone}`,
          `Occasion: ${reservation.occasion}`,
          reservation.specialRequest ? `Special Request: ${reservation.specialRequest}` : '',
        ]
          .filter(Boolean)
          .join('\n'),
      }),
    });

    const data = await res.json();
    return {
      sent: Boolean(data.success),
      message: data.success ? 'Booking email sent!' : data.message || 'Email delivery failed.',
    };
  } catch {
    return { sent: false, message: 'Network error sending email.' };
  }
}

/**
 * 100% Free WhatsApp Notification Link Builder (wa.me click-to-chat)
 */
export function buildOrderWhatsAppUrl(order: OrderRecord, settings: SiteSettings): string {
  const cleanPhone = settings.whatsappNumber.replace(/[^\d]/g, '');
  const itemsList = order.items
    .map((item) => `- ${item.name} x${item.quantity} (৳${(item.priceBDT * item.quantity).toLocaleString()})`)
    .join('\n');

  const isCash = order.paymentMethod === 'Cash (Dine-In)';

  const text = [
    `*NEW ORDER — ${settings.restaurantName}* 🔥`,
    `Order ID: *${order.orderNumber}*`,
    `Name: ${order.customerName}`,
    `Phone: ${order.customerPhone}`,
    `Type: ${order.orderType}`,
    `Address: ${order.deliveryAddress}`,
    ``,
    `*Order Items:*`,
    itemsList,
    ``,
    `*Total Payable:* ৳${order.totalBDT.toLocaleString()}`,
    isCash
      ? `*Payment:* Cash at Restaurant (Dine-In)`
      : `*Payment:* bKash Send Money\n*Sender bKash:* ${order.bkashSenderNumber}\n*TrxID:* ${order.bkashTrxId}`,
    order.notes ? `\nNote: ${order.notes}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`;
}

export function buildReservationWhatsAppUrl(
  reservation: ReservationRecord,
  settings: SiteSettings
): string {
  const cleanPhone = settings.whatsappNumber.replace(/[^\d]/g, '');
  const text = [
    `*TABLE RESERVATION — ${settings.restaurantName}* 🥢`,
    `Booking Code: *${reservation.bookingCode}*`,
    `Guest: ${reservation.guestName}`,
    `Phone: ${reservation.guestPhone}`,
    `Date: *${reservation.date}* at *${reservation.timeSlot}*`,
    `Party Size: ${reservation.guests} Guests`,
    `Zone: ${reservation.seatingZone}`,
    `Occasion: ${reservation.occasion}`,
    reservation.specialRequest ? `Request: ${reservation.specialRequest}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`;
}

export function buildCustomerWhatsAppConfirmUrl(
  phone: string,
  message: string
): string {
  let digits = phone.replace(/[^\d]/g, '');
  if (digits.startsWith('01') && digits.length === 11) {
    digits = '88' + digits;
  }
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
