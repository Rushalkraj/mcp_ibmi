const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Sample data
const invoices = [
  {
    id: "INV-2024-001",
    customerId: "CUST-001",
    customerName: "ABC Corporation",
    amount: 2500.00,
    status: "pending",
    dueDate: "2024-02-15",
    createdDate: "2024-01-15",
    description: "Steel beams and concrete supplies"
  },
  {
    id: "INV-2024-002",
    customerId: "CUST-002",
    customerName: "XYZ Industries",
    amount: 1200.00,
    status: "overdue",
    dueDate: "2024-01-30",
    createdDate: "2024-01-10",
    description: "Electrical components"
  },
  {
    id: "INV-2024-003",
    customerId: "CUST-001",
    customerName: "ABC Corporation",
    amount: 3200.00,
    status: "draft",
    dueDate: "2024-03-01",
    createdDate: "2024-01-20",
    description: "Roofing materials"
  },
  {
    id: "INV-2024-004",
    customerId: "CUST-003",
    customerName: "Tech Solutions Ltd",
    amount: 1800.00,
    status: "paid",
    dueDate: "2024-01-25",
    createdDate: "2024-01-05",
    description: "Plumbing fixtures"
  }
];

const orders = [
  {
    id: "ORD-2024-001",
    customerId: "CUST-001",
    customerName: "ABC Corporation",
    amount: 2500.00,
    status: "delivered",
    orderDate: "2024-01-15",
    expectedDeliveryDate: "2024-01-20",
    items: [
      {
        productId: "PROD-001",
        productName: "Steel Beams",
        quantity: 10,
        unitPrice: 150.00
      },
      {
        productId: "PROD-002",
        productName: "Concrete Mix",
        quantity: 5,
        unitPrice: 200.00
      }
    ]
  },
  {
    id: "ORD-2024-002",
    customerId: "CUST-002",
    customerName: "XYZ Industries",
    amount: 1200.00,
    status: "shipped",
    orderDate: "2024-01-10",
    expectedDeliveryDate: "2024-01-25",
    items: [
      {
        productId: "PROD-003",
        productName: "Electrical Wire",
        quantity: 20,
        unitPrice: 60.00
      }
    ]
  },
  {
    id: "ORD-2024-003",
    customerId: "CUST-003",
    customerName: "Tech Solutions Ltd",
    amount: 800.00,
    status: "processing",
    orderDate: "2024-01-20",
    expectedDeliveryDate: "2024-02-01",
    items: [
      {
        productId: "PROD-004",
        productName: "Plumbing Pipes",
        quantity: 8,
        unitPrice: 100.00
      }
    ]
  },
  {
    id: "ORD-2024-004",
    customerId: "CUST-004",
    customerName: "StartupCo",
    amount: 500.00,
    status: "pending",
    orderDate: "2024-01-25",
    expectedDeliveryDate: "2024-02-05",
    items: [
      {
        productId: "PROD-005",
        productName: "Paint Supplies",
        quantity: 10,
        unitPrice: 50.00
      }
    ]
  }
];

// Helper functions
function filterInvoices(query) {
  let filtered = [...invoices];
  
  if (query.customerId) {
    filtered = filtered.filter(inv => inv.customerId === query.customerId);
  }
  if (query.status) {
    filtered = filtered.filter(inv => inv.status === query.status);
  }
  if (query.minAmount) {
    filtered = filtered.filter(inv => inv.amount >= parseFloat(query.minAmount));
  }
  if (query.maxAmount) {
    filtered = filtered.filter(inv => inv.amount <= parseFloat(query.maxAmount));
  }
  if (query.startDate) {
    filtered = filtered.filter(inv => inv.createdDate >= query.startDate);
  }
  if (query.endDate) {
    filtered = filtered.filter(inv => inv.createdDate <= query.endDate);
  }
  
  return filtered;
}

function filterOrders(query) {
  let filtered = [...orders];
  
  if (query.customerId) {
    filtered = filtered.filter(ord => ord.customerId === query.customerId);
  }
  if (query.status) {
    filtered = filtered.filter(ord => ord.status === query.status);
  }
  if (query.minAmount) {
    filtered = filtered.filter(ord => ord.amount >= parseFloat(query.minAmount));
  }
  if (query.maxAmount) {
    filtered = filtered.filter(ord => ord.amount <= parseFloat(query.maxAmount));
  }
  if (query.startDate) {
    filtered = filtered.filter(ord => ord.orderDate >= query.startDate);
  }
  if (query.endDate) {
    filtered = filtered.filter(ord => ord.orderDate <= query.endDate);
  }
  
  return filtered;
}

function calculateInvoiceSummary() {
  const totalInvoices = invoices.length;
  const totalAmount = invoices.reduce((sum, inv) => sum + inv.amount, 0);
  const paidAmount = invoices.filter(inv => inv.status === 'paid').reduce((sum, inv) => sum + inv.amount, 0);
  const pendingAmount = invoices.filter(inv => inv.status === 'pending').reduce((sum, inv) => sum + inv.amount, 0);
  const overdueAmount = invoices.filter(inv => inv.status === 'overdue').reduce((sum, inv) => sum + inv.amount, 0);
  const draftAmount = invoices.filter(inv => inv.status === 'draft').reduce((sum, inv) => sum + inv.amount, 0);
  
  return {
    totalInvoices,
    totalAmount,
    paidAmount,
    pendingAmount,
    overdueAmount,
    draftAmount
  };
}

function calculateOrderSummary() {
  const totalOrders = orders.length;
  const totalAmount = orders.reduce((sum, ord) => sum + ord.amount, 0);
  const deliveredAmount = orders.filter(ord => ord.status === 'delivered').reduce((sum, ord) => sum + ord.amount, 0);
  const shippedAmount = orders.filter(ord => ord.status === 'shipped').reduce((sum, ord) => sum + ord.amount, 0);
  const processingAmount = orders.filter(ord => ord.status === 'processing').reduce((sum, ord) => sum + ord.amount, 0);
  const pendingAmount = orders.filter(ord => ord.status === 'pending').reduce((sum, ord) => sum + ord.amount, 0);
  
  return {
    totalOrders,
    totalAmount,
    deliveredAmount,
    shippedAmount,
    processingAmount,
    pendingAmount
  };
}

// Routes

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'healthy', 
    message: 'BuildMate Dummy API is running',
    timestamp: new Date().toISOString()
  });
});

// Invoice routes
app.get('/api/invoices/summary', (req, res) => {
  try {
    const summary = calculateInvoiceSummary();
    res.json(summary);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch invoice summary' });
  }
});

app.get('/api/invoices/:id', (req, res) => {
  try {
    const invoice = invoices.find(inv => inv.id === req.params.id);
    if (!invoice) {
      return res.status(404).json({ error: 'Invoice not found' });
    }
    res.json(invoice);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch invoice' });
  }
});

app.get('/api/invoices', (req, res) => {
  try {
    const filteredInvoices = filterInvoices(req.query);
    res.json(filteredInvoices);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch invoices' });
  }
});

// Order routes
app.get('/api/orders/summary', (req, res) => {
  try {
    const summary = calculateOrderSummary();
    res.json(summary);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch order summary' });
  }
});

app.get('/api/orders/:id', (req, res) => {
  try {
    const order = orders.find(ord => ord.id === req.params.id);
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }
    res.json(order);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch order' });
  }
});

app.get('/api/orders', (req, res) => {
  try {
    const filteredOrders = filterOrders(req.query);
    res.json(filteredOrders);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 BuildMate Dummy API Server running on http://localhost:${PORT}`);
  console.log(`📊 Available endpoints:`);
  console.log(`   GET /health - Health check`);
  console.log(`   GET /api/invoices - Search invoices`);
  console.log(`   GET /api/invoices/:id - Get invoice details`);
  console.log(`   GET /api/invoices/summary - Invoice summary`);
  console.log(`   GET /api/orders - Search orders`);
  console.log(`   GET /api/orders/:id - Get order details`);
  console.log(`   GET /api/orders/summary - Order summary`);
  console.log(`\n📋 Sample data loaded:`);
  console.log(`   ${invoices.length} invoices`);
  console.log(`   ${orders.length} orders`);
});
