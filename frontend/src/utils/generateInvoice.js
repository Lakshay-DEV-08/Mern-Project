import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const safeText = (value, fallback = '') => {
  if (value === null || value === undefined || value === '') return fallback;
  return String(value);
};

const safeNumber = (value, fallback = 0) => {
  const num = Number(value);
  return Number.isFinite(num) ? num : fallback;
};

const getCurrentUserName = () => {
  try {
    const userInfo = JSON.parse(localStorage.getItem('userInfo') || 'null');
    return safeText(userInfo?.name, 'Valued Customer');
  } catch {
    return 'Valued Customer';
  }
};

const calculateInvoiceTotals = (order = {}) => {
  const items = Array.isArray(order.orderItems) ? order.orderItems : [];
  const subtotal = items.reduce((sum, item) => {
    const qty = safeNumber(item?.qty, 1);
    const price = safeNumber(item?.price, 0);
    return sum + qty * price;
  }, 0);

  const gstRate = safeNumber(order?.gstRate, 0.18);
  const gstAmount = Number((subtotal * gstRate).toFixed(2));
  const shippingCharge = safeNumber(order?.shippingCharge, subtotal > 1000 ? 0 : order?.shippingCharge ?? 50);
  const discountAmount = safeNumber(order?.discountAmount, 0);
  const finalAmount = Number((subtotal + gstAmount + shippingCharge - discountAmount).toFixed(2));

  return { subtotal, gstRate, gstAmount, shippingCharge, discountAmount, finalAmount };
};

export const generateInvoice = (order = {}) => {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const orderId = safeText(order?._id, 'N/A');
  const createdDate = order?.createdAt ? new Date(order.createdAt).toLocaleDateString('en-IN') : 'N/A';
  const paymentMethod = safeText(order?.paymentMethod, 'Online');
  const status = order?.isPaid ? 'PAID' : 'PROCESSING';
  const totals = calculateInvoiceTotals(order);
  const customerName = safeText(order?.user?.name || getCurrentUserName(), 'Valued Customer');
  const shippingAddress = order?.shippingAddress || {};
  const addressLines = [
    safeText(shippingAddress.address),
    safeText(shippingAddress.city) + (shippingAddress.postalCode ? ` - ${shippingAddress.postalCode}` : ''),
    safeText(shippingAddress.state),
    safeText(shippingAddress.country),
  ].filter(Boolean);

  // Company Header
  doc.setFontSize(22);
  doc.setTextColor('#4f46e5');
  doc.setFont('helvetica', 'bold');
  doc.text('MERN Store', 40, 50);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor('#4b5563');
  doc.text('123 Tech Park, Sector 21', 40, 70);
  doc.text('Mumbai, Maharashtra 400001', 40, 84);
  doc.text('Phone: +91 98765 43210', 40, 98);
  doc.text('Email: support@mernstore.com', 40, 112);

  // Invoice title and status box
  doc.setFillColor('#4f46e5');
  doc.rect(380, 40, 170, 45, 'F');
  doc.setFontSize(14);
  doc.setTextColor('#ffffff');
  doc.text('TAX INVOICE', 392, 62);
  doc.setFontSize(10);
  doc.text('ORDER RECEIPT', 392, 76);
  doc.setFontSize(12);
  doc.text(`Invoice #${orderId.slice(-8)}`, 392, 98);

  // Customer / Order details section
  doc.setDrawColor('#e5e7eb');
  doc.setLineWidth(0.5);
  doc.line(40, 130, 555, 130);

  doc.setFontSize(10);
  doc.setTextColor('#111827');
  doc.setFont('helvetica', 'bold');
  doc.text('Bill To:', 40, 150);
  doc.setFont('helvetica', 'normal');
  doc.text(customerName, 40, 166);
  addressLines.forEach((line, index) => doc.text(line, 40, 182 + index * 14));

  doc.setFont('helvetica', 'bold');
  doc.text('Order Details:', 320, 150);
  doc.setFont('helvetica', 'normal');
  doc.text(`Order ID: ${orderId}`, 320, 166);
  doc.text(`Date: ${createdDate}`, 320, 182);
  doc.text(`Status: ${status}`, 320, 198);
  doc.text(`Payment: ${paymentMethod}`, 320, 214);

  // Table Data
  const tableRows = (order?.orderItems || []).map((item, index) => {
    const qty = safeNumber(item?.qty, 1);
    const price = safeNumber(item?.price, 0);
    const lineTotal = Number((qty * price).toFixed(2));
    return [
      index + 1,
      safeText(item?.name, 'Unnamed Item'),
      `INR ${price.toFixed(2)}`,
      qty,
      `INR ${lineTotal.toFixed(2)}`,
    ];
  });

  autoTable(doc, {
    startY: 240,
    head: [['#', 'Item Description', 'Price', 'Qty', 'Total']],
    body: tableRows,
    theme: 'grid',
    headStyles: { fillColor: '#4f46e5', textColor: '#ffffff' },
    styles: { font: 'helvetica', fontSize: 10, cellPadding: 8 },
    columnStyles: {
      0: { cellWidth: 30 },
      1: { cellWidth: 230 },
      2: { cellWidth: 70 },
      3: { cellWidth: 40 },
      4: { cellWidth: 70 },
    },
  });

  const summaryStartY = doc.lastAutoTable ? doc.lastAutoTable.finalY + 20 : 280;
  doc.setFontSize(10);
  doc.setTextColor('#111827');
  doc.setFont('helvetica', 'normal');

  const summaryX = 350;
  doc.text('Subtotal', summaryX, summaryStartY);
  doc.text(`INR ${totals.subtotal.toFixed(2)}`, summaryX + 120, summaryStartY, { align: 'right' });
  doc.text(`GST (${(totals.gstRate * 100).toFixed(0)}%)`, summaryX, summaryStartY + 14);
  doc.text(`INR ${totals.gstAmount.toFixed(2)}`, summaryX + 120, summaryStartY + 14, { align: 'right' });
  doc.text('Shipping', summaryX, summaryStartY + 28);
  doc.text(`INR ${totals.shippingCharge.toFixed(2)}`, summaryX + 120, summaryStartY + 28, { align: 'right' });
  doc.text('Discount', summaryX, summaryStartY + 42);
  doc.text(`INR ${totals.discountAmount.toFixed(2)}`, summaryX + 120, summaryStartY + 42, { align: 'right' });

  doc.setFont('helvetica', 'bold');
  doc.text('Total Amount', summaryX, summaryStartY + 66);
  doc.text(`INR ${totals.finalAmount.toFixed(2)}`, summaryX + 120, summaryStartY + 66, { align: 'right' });

  // Footer signature / QR section
  const footerY = summaryStartY + 100;
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text('Notes:', 40, footerY);
  doc.text('Thank you for shopping with MERN Store. Please keep this invoice for your records.', 40, footerY + 14);

  // Signature line
  doc.line(40, footerY + 50, 180, footerY + 50);
  doc.text('Authorized Signature', 40, footerY + 64);

  // QR placeholder
  const qrX = 420;
  const qrY = footerY - 10;
  doc.setDrawColor('#d1d5db');
  doc.rect(qrX, qrY, 110, 110);
  doc.setFontSize(8);
  doc.setTextColor('#6b7280');
  doc.text('Scan to verify', qrX + 55, qrY + 60, { align: 'center' });

  doc.save(`Invoice_${orderId}.pdf`);
};