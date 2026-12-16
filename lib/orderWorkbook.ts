import writeXlsxFile, { type Row } from "write-excel-file/browser";
import type { AdminOrder } from "./orders";

function worksheet(sheet: string, columns: [string, number][], rows: Row[]) {
  const header: Row = columns.map(([value]) => ({
    value, fontWeight: "bold", backgroundColor: "#193C36", color: "#FFFFFF",
  }));
  return {
    sheet,
    columns: columns.map(([, width]) => ({ width })),
    data: [header, ...rows],
    stickyRowsCount: 1,
    autoFilter: {
      from: { row: 1, column: 1 },
      to: { row: rows.length + 1, column: columns.length },
    },
  };
}

function money(value: number) {
  return { value, format: "#,##0.00" };
}

export function createOrderWorkbook(orders: AdminOrder[]) {
  const summaries: Row[] = [];
  const items: Row[] = [];

  for (const order of orders) {
    const address = order.shipping_address;
    const reference = order.id.slice(0, 8).toUpperCase();
    summaries.push([
      reference, { value: new Date(order.created_at), format: "yyyy-mm-dd hh:mm" },
      order.status, order.payment_method === "cod" ? "Cash on delivery" : "Paid online",
      [address?.firstName, address?.lastName].filter(Boolean).join(" "),
      order.customer_phone, order.customer_email,
      address?.address, address?.apartment, address?.city, address?.state, address?.zip, address?.country,
      money(order.subtotal), money(order.shipping), money(order.total),
      order.id, order.user_id || "Guest",
    ]);
    for (const item of order.order_items ?? []) {
      items.push([
        reference, item.name, item.color, item.size, item.quantity,
        money(item.price), money(item.price * item.quantity), order.id, item.product_id,
      ]);
    }
  }

  return writeXlsxFile([
    worksheet("Orders", [
      ["Order #", 15], ["Placed (UTC)", 23], ["Status", 17], ["Payment", 21],
      ["Customer", 26], ["Phone", 20], ["Email", 34], ["Address", 40],
      ["Apartment", 18], ["City", 20], ["State", 20], ["Postal code", 16], ["Country", 18],
      ["Subtotal after discounts (LKR)", 34], ["Shipping (LKR)", 20], ["Total (LKR)", 18],
      ["Order ID", 41], ["Customer ID", 41],
    ], summaries),
    worksheet("Order Items", [
      ["Order #", 15], ["Product", 38], ["Color", 18], ["Size", 12], ["Quantity", 14],
      ["Unit price (LKR)", 21], ["Line total (LKR)", 21], ["Order ID", 41], ["Product ID", 41],
    ], items),
  ]);
}
