import axios, { AxiosInstance, AxiosRequestConfig } from 'axios';
import { config } from '../config.js';

// Types
export interface Invoice {
    id: string;
    customerId: string;
    customerName: string;
    amount: number;
    status: 'paid' | 'pending' | 'overdue' | 'draft';
    dueDate: string;
    createdDate: string;
    description?: string;
}

export interface Order {
    id: string;
    customerId: string;
    customerName: string;
    amount: number;
    status: 'delivered' | 'shipped' | 'processing' | 'pending';
    orderDate: string;
    expectedDeliveryDate?: string;
    items: Array<{
        productId: string;
        productName: string;
        quantity: number;
        unitPrice: number;
    }>;
}

export interface InvoiceSummary {
    totalInvoices: number;
    totalAmount: number;
    paidAmount: number;
    pendingAmount: number;
    overdueAmount: number;
    draftAmount: number;
}

export interface OrderSummary {
    totalOrders: number;
    totalAmount: number;
    deliveredAmount: number;
    shippedAmount: number;
    processingAmount: number;
    pendingAmount: number;
}

export interface ApiError {
    message: string;
    status?: number;
    code?: string;
}

// API Service Class
export class ApiService {
    private client: AxiosInstance;
    private baseUrl: string;

    constructor() {
        this.baseUrl = config.NODEJS_API_BASE_URL;

        this.client = axios.create({
            baseURL: this.baseUrl,
            timeout: config.API_TIMEOUT,
            headers: {
                'Content-Type': 'application/json',
                'User-Agent': `${config.SERVER_NAME}/${config.SERVER_VERSION}`
            }
        });

        // Add request interceptor for logging
        this.client.interceptors.request.use(
            (config) => {
                console.log(`API Request: ${config.method?.toUpperCase()} ${config.url}`);
                return config;
            },
            (error) => {
                console.error('API Request Error:', error);
                return Promise.reject(error);
            }
        );

        // Add response interceptor for error handling
        this.client.interceptors.response.use(
            (response) => {
                console.log(`API Response: ${response.status} ${response.config.url}`);
                return response;
            },
            (error) => {
                console.error('API Response Error:', error.response?.status, error.message);
                return Promise.reject(this.handleApiError(error));
            }
        );
    }

    private handleApiError(error: any): ApiError {
        if (error.response) {
            // Server responded with error status
            return {
                message: error.response.data?.message || `HTTP ${error.response.status}: ${error.response.statusText}`,
                status: error.response.status,
                code: error.response.data?.code
            };
        } else if (error.request) {
            // Request was made but no response received
            return {
                message: 'No response received from API server',
                code: 'NO_RESPONSE'
            };
        } else {
            // Something else happened
            return {
                message: error.message || 'Unknown API error',
                code: 'UNKNOWN_ERROR'
            };
        }
    }

    // Invoice Methods
    async searchInvoices(filters: {
        customerId?: string;
        status?: string;
        minAmount?: number;
        maxAmount?: number;
        startDate?: string;
        endDate?: string;
    }): Promise<Invoice[]> {
        try {
            const response = await this.client.get('/invoices', { params: filters });
            return response.data;
        } catch (error) {
            console.error('Error searching invoices:', error);
            throw new Error('Failed to search invoices. Please try again or contact support.');
        }
    }

    async getInvoiceDetails(invoiceId: string): Promise<Invoice> {
        try {
            const response = await this.client.get(`/invoices/${invoiceId}`);
            return response.data;
        } catch (error) {
            console.error('Error getting invoice details:', error);
            throw new Error(`Failed to get invoice details for ID: ${invoiceId}. Please verify the invoice ID and try again.`);
        }
    }

    async getInvoicesSummary(): Promise<InvoiceSummary> {
        try {
            const response = await this.client.get('/invoices/summary');
            return response.data;
        } catch (error) {
            console.error('Error getting invoices summary:', error);
            throw new Error('Failed to get invoices summary. Please try again or contact support.');
        }
    }

    // Order Methods
    async searchOrders(filters: {
        customerId?: string;
        status?: string;
        minAmount?: number;
        maxAmount?: number;
        startDate?: string;
        endDate?: string;
    }): Promise<Order[]> {
        try {
            const response = await this.client.get('/orders', { params: filters });
            return response.data;
        } catch (error) {
            console.error('Error searching orders:', error);
            throw new Error('Failed to search orders. Please try again or contact support.');
        }
    }

    async getOrderDetails(orderId: string): Promise<Order> {
        try {
            const response = await this.client.get(`/orders/${orderId}`);
            return response.data;
        } catch (error) {
            console.error('Error getting order details:', error);
            throw new Error(`Failed to get order details for ID: ${orderId}. Please verify the order ID and try again.`);
        }
    }

    async getOrdersSummary(): Promise<OrderSummary> {
        try {
            const response = await this.client.get('/orders/summary');
            return response.data;
        } catch (error) {
            console.error('Error getting orders summary:', error);
            throw new Error('Failed to get orders summary. Please try again or contact support.');
        }
    }

    // Health Check
    async healthCheck(): Promise<boolean> {
        try {
            const response = await this.client.get('/health');
            return response.status === 200;
        } catch (error) {
            console.error('Health check failed:', error);
            return false;
        }
    }

    // Get API Status
    async getApiStatus(): Promise<{ status: string; message: string; timestamp: string }> {
        try {
            const response = await this.client.get('/health');
            return {
                status: 'healthy',
                message: 'API is responding normally',
                timestamp: new Date().toISOString()
            };
        } catch (error) {
            return {
                status: 'unhealthy',
                message: 'API is not responding',
                timestamp: new Date().toISOString()
            };
        }
    }
    async askGemini(prompt: string) {
    try {
      const response = await axios.post(
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent",
        {
          contents: [{ parts: [{ text: prompt }] }]
        },
        {
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": config.GEMINI_API_KEY
          }
        }
      );

      return response.data.candidates[0].content.parts[0].text;
    } catch (error: any) {
      console.error("Gemini API Error:", error.response?.data || error.message);
      throw new Error("Failed to get response from Gemini");
    }
  }
}

// Export singleton instance
export const apiService = new ApiService();
export default apiService;
