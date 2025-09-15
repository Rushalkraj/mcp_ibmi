import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { CallToolRequestSchema, ListToolsRequestSchema } from "@modelcontextprotocol/sdk/types.js";
import dotenv from "dotenv";
import { config } from "./config.js";
import { toolsService } from "./services/toolsService.js";

// Load environment variables
dotenv.config();

// Create MCP Server
const server = new Server({
    name: config.SERVER_NAME,
    version: config.SERVER_VERSION,
}, {
    capabilities: {
        resources: {},
        tools: {},
        prompts: {},
    }
});

// Register tools
server.setRequestHandler(ListToolsRequestSchema, async () => {
    return {
        tools: [
            {
                name: "search_invoices",
                description: "Search for invoices based on various criteria like customer, status, amount, and date range",
                inputSchema: {
                    type: "object",
                    properties: {
                        customerId: { type: "string", description: "Filter by customer ID" },
                        status: { type: "string", enum: ["paid", "pending", "overdue", "draft"], description: "Filter by invoice status" },
                        minAmount: { type: "number", description: "Minimum invoice amount" },
                        maxAmount: { type: "number", description: "Maximum invoice amount" },
                        startDate: { type: "string", description: "Start date for invoice search (YYYY-MM-DD)" },
                        endDate: { type: "string", description: "End date for invoice search (YYYY-MM-DD)" }
                    }
                }
            },
            {
                name: "get_invoice_details",
                description: "Get detailed information about a specific invoice by ID",
                inputSchema: {
                    type: "object",
                    properties: {
                        invoiceId: { type: "string", description: "The invoice ID to retrieve details for" }
                    },
                    required: ["invoiceId"]
                }
            },
            {
                name: "get_invoices_summary",
                description: "Get summary statistics for all invoices including totals by status",
                inputSchema: {
                    type: "object",
                    properties: {}
                }
            },
            {
                name: "search_orders",
                description: "Search for orders based on various criteria like customer, status, amount, and date range",
                inputSchema: {
                    type: "object",
                    properties: {
                        customerId: { type: "string", description: "Filter by customer ID" },
                        status: { type: "string", enum: ["delivered", "shipped", "processing", "pending"], description: "Filter by order status" },
                        minAmount: { type: "number", description: "Minimum order amount" },
                        maxAmount: { type: "number", description: "Maximum order amount" },
                        startDate: { type: "string", description: "Start date for order search (YYYY-MM-DD)" },
                        endDate: { type: "string", description: "End date for order search (YYYY-MM-DD)" }
                    }
                }
            },
            {
                name: "get_order_details",
                description: "Get detailed information about a specific order by ID",
                inputSchema: {
                    type: "object",
                    properties: {
                        orderId: { type: "string", description: "The order ID to retrieve details for" }
                    },
                    required: ["orderId"]
                }
            },
            {
                name: "get_orders_summary",
                description: "Get summary statistics for all orders including totals by status",
                inputSchema: {
                    type: "object",
                    properties: {}
                }
            }
        ]
    };
});

// Handle tool calls
server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;

    try {
        switch (name) {
            case "search_invoices":
                return await toolsService.searchInvoices(args || {});

            case "get_invoice_details":
                return await toolsService.getInvoiceDetails(args || {});

            case "get_invoices_summary":
                return await toolsService.getInvoicesSummary();

            case "search_orders":
                return await toolsService.searchOrders(args || {});

            case "get_order_details":
                return await toolsService.getOrderDetails(args || {});

            case "get_orders_summary":
                return await toolsService.getOrdersSummary();

            default:
                throw new Error(`Unknown tool: ${name}`);
        }
    } catch (error) {
        console.error(`Error executing tool ${name}:`, error);
        return {
            content: [
                {
                    type: "text",
                    text: `Error: ${error instanceof Error ? error.message : 'Unknown error occurred'}`
                }
            ],
            isError: true
        };
    }
});

// Main function
async function main() {
    console.log(`Starting ${config.SERVER_NAME} v${config.SERVER_VERSION}...`);
    console.log(`API Base URL: ${config.NODEJS_API_BASE_URL}`);

    const transport = new StdioServerTransport();
    await server.connect(transport);

    console.log("MCP Server connected and ready!");
    console.log("Available tools: search_invoices, get_invoice_details, get_invoices_summary, search_orders, get_order_details, get_orders_summary");
}

// Start the server
main().catch((error) => {
    console.error("Failed to start MCP server:", error);
    process.exit(1);
});