import { apiService, Invoice, Order, InvoiceSummary, OrderSummary } from './apiService.js';
import { z } from 'zod';

// Tool schemas for validation
export async function askGeminiTool(prompt: string) {
  return await apiService.askGemini(prompt);
}
export const SearchInvoicesSchema = z.object({
    customerId: z.string().optional(),
    status: z.enum(['paid', 'pending', 'overdue', 'draft']).optional(),
    minAmount: z.number().optional(),
    maxAmount: z.number().optional(),
    startDate: z.string().optional(),
    endDate: z.string().optional(),
});

export const GetInvoiceDetailsSchema = z.object({
    invoiceId: z.string(),
});

export const SearchOrdersSchema = z.object({
    customerId: z.string().optional(),
    status: z.enum(['delivered', 'shipped', 'processing', 'pending']).optional(),
    minAmount: z.number().optional(),
    maxAmount: z.number().optional(),
    startDate: z.string().optional(),
    endDate: z.string().optional(),
});

export const GetOrderDetailsSchema = z.object({
    orderId: z.string(),
});

// Tool implementations
export class ToolsService {

    async searchInvoices(args: any) {
        const validatedArgs = SearchInvoicesSchema.parse(args || {});
        const invoices = await apiService.searchInvoices(validatedArgs);

        if (invoices.length === 0) {
            return {
                content: [
                    {
                        type: "text",
                        text: "No invoices found matching your criteria. Please try adjusting your search parameters."
                    }
                ]
            };
        }

        const invoiceList = invoices.map(invoice =>
            `📄 Invoice ${invoice.id} - ${invoice.customerName}\n` +
            `   Amount: $${invoice.amount.toFixed(2)} | Status: ${invoice.status}\n` +
            `   Due Date: ${invoice.dueDate} | Created: ${invoice.createdDate}\n`
        ).join('\n');

        return {
            content: [
                {
                    type: "text",
                    text: `Found ${invoices.length} invoice${invoices.length === 1 ? '' : 's'} matching your criteria:\n\n${invoiceList}\n\nIs there anything else I can help you with today?`
                }
            ]
        };
    }

    async getInvoiceDetails(args: any) {
        const validatedArgs = GetInvoiceDetailsSchema.parse(args || {});
        const invoice = await apiService.getInvoiceDetails(validatedArgs.invoiceId);

        const statusEmoji = {
            'paid': '✅',
            'pending': '⏳',
            'overdue': '⚠️',
            'draft': '📝'
        };

        return {
            content: [
                {
                    type: "text",
                    text: `📄 Invoice Details for ${invoice.id}:\n\n` +
                        `Customer: ${invoice.customerName} (${invoice.customerId})\n` +
                        `Amount: $${invoice.amount.toFixed(2)}\n` +
                        `Status: ${statusEmoji[invoice.status]} ${invoice.status}\n` +
                        `Due Date: ${invoice.dueDate}\n` +
                        `Created: ${invoice.createdDate}\n` +
                        (invoice.description ? `Description: ${invoice.description}\n` : '') +
                        `\nIs there anything else I can help you with today?`
                }
            ]
        };
    }

    async getInvoicesSummary() {
        const summary = await apiService.getInvoicesSummary();

        return {
            content: [
                {
                    type: "text",
                    text: `📊 Invoice Summary:\n\n` +
                        `Total Invoices: ${summary.totalInvoices}\n` +
                        `Total Amount: $${summary.totalAmount.toFixed(2)}\n\n` +
                        `Breakdown by Status:\n` +
                        `• ✅ Paid: $${summary.paidAmount.toFixed(2)}\n` +
                        `• ⏳ Pending: $${summary.pendingAmount.toFixed(2)}\n` +
                        `• ⚠️ Overdue: $${summary.overdueAmount.toFixed(2)}\n` +
                        `• 📝 Draft: $${summary.draftAmount.toFixed(2)}\n\n` +
                        `Is there anything else I can help you with today?`
                }
            ]
        };
    }

    async searchOrders(args: any) {
        const validatedArgs = SearchOrdersSchema.parse(args || {});
        const orders = await apiService.searchOrders(validatedArgs);

        if (orders.length === 0) {
            return {
                content: [
                    {
                        type: "text",
                        text: "No orders found matching your criteria. Please try adjusting your search parameters."
                    }
                ]
            };
        }

        const orderList = orders.map(order =>
            `📦 Order ${order.id} - ${order.customerName}\n` +
            `   Amount: $${order.amount.toFixed(2)} | Status: ${order.status}\n` +
            `   Order Date: ${order.orderDate}\n` +
            (order.expectedDeliveryDate ? `   Expected Delivery: ${order.expectedDeliveryDate}\n` : '')
        ).join('\n');

        return {
            content: [
                {
                    type: "text",
                    text: `Found ${orders.length} order${orders.length === 1 ? '' : 's'} matching your criteria:\n\n${orderList}\n\nIs there anything else I can help you with today?`
                }
            ]
        };
    }

    async getOrderDetails(args: any) {
        const validatedArgs = GetOrderDetailsSchema.parse(args || {});
        const order = await apiService.getOrderDetails(validatedArgs.orderId);

        const statusEmoji = {
            'delivered': '✅',
            'shipped': '🚚',
            'processing': '⚙️',
            'pending': '⏳'
        };

        const itemsList = order.items.map(item =>
            `   • ${item.productName} (${item.productId})\n` +
            `     Quantity: ${item.quantity} @ $${item.unitPrice.toFixed(2)} each`
        ).join('\n');

        return {
            content: [
                {
                    type: "text",
                    text: `📦 Order Details for ${order.id}:\n\n` +
                        `Customer: ${order.customerName} (${order.customerId})\n` +
                        `Amount: $${order.amount.toFixed(2)}\n` +
                        `Status: ${statusEmoji[order.status]} ${order.status}\n` +
                        `Order Date: ${order.orderDate}\n` +
                        (order.expectedDeliveryDate ? `Expected Delivery: ${order.expectedDeliveryDate}\n` : '') +
                        `\nItems:\n${itemsList}\n\nIs there anything else I can help you with today?`
                }
            ]
        };
    }

    async getOrdersSummary() {
        const summary = await apiService.getOrdersSummary();

        return {
            content: [
                {
                    type: "text",
                    text: `📊 Order Summary:\n\n` +
                        `Total Orders: ${summary.totalOrders}\n` +
                        `Total Amount: $${summary.totalAmount.toFixed(2)}\n\n` +
                        `Breakdown by Status:\n` +
                        `• ✅ Delivered: $${summary.deliveredAmount.toFixed(2)}\n` +
                        `• 🚚 Shipped: $${summary.shippedAmount.toFixed(2)}\n` +
                        `• ⚙️ Processing: $${summary.processingAmount.toFixed(2)}\n` +
                        `• ⏳ Pending: $${summary.pendingAmount.toFixed(2)}\n\n` +
                        `Is there anything else I can help you with today?`
                }
            ]
        };
    }
}

// Export singleton instance
export const toolsService = new ToolsService();
export default toolsService;
