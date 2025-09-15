// BuildMate MCP Server Configuration
export const config = {
    GEMINI_API_KEY: process.env.GEMINI_API_KEY || "AIzaSyAs8LiTJGxG-ornMJXujWzqvktD6dxUlrI",
    // API Configuration
    NODEJS_API_BASE_URL: process.env.NODEJS_API_BASE_URL || 'http://localhost:3001/api',

    // Server Configuration
    SERVER_NAME: 'BuildMate Invoice & Order MCP Server',
    SERVER_VERSION: '1.0.0',

    // API Timeout (in milliseconds)
    API_TIMEOUT: parseInt(process.env.API_TIMEOUT || '5000'),

    // Log Level
    LOG_LEVEL: process.env.LOG_LEVEL || 'info',

    // DB2 Configuration (for future use)
    DB2_CONNECTION_STRING: process.env.DB2_CONNECTION_STRING || '',

    // BuildMate Company Information
    COMPANY: {
        name: 'BuildMate Building Supplies',
        description: 'Your trusted partner for quality building materials and supplies',
        supportEmail: 'support@buildmate.com',
        phone: '1-800-BUILDMATE'
    }
};

export default config;
