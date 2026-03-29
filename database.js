require('dotenv').config();
const { Pool } = require('pg');
const bcrypt = require('bcrypt');

const pool = new Pool({
    user: process.env.PGUSER || 'postgres',
    host: process.env.PGHOST || 'localhost',
    database: process.env.PGDATABASE || 'rateverse',
    password: process.env.PGPASSWORD || 'postgres',
    port: process.env.PGPORT || 5432,
});

pool.connect((err, client, release) => {
    if (err) {
        return console.error('Error acquiring client', err.stack);
    }
    console.log('Connected to the PostgreSQL database.');
    release();
});

// Initialize tables
async function initializeDB() {
    try {
        // Users table
        await pool.query(`
            CREATE TABLE IF NOT EXISTS users (
                id SERIAL PRIMARY KEY,
                fullname VARCHAR(255) NOT NULL,
                age INTEGER,
                username VARCHAR(100) UNIQUE NOT NULL,
                country VARCHAR(100),
                profile_picture TEXT,
                auth_provider VARCHAR(50) DEFAULT 'local',
                email VARCHAR(255) UNIQUE NOT NULL,
                email_verified BOOLEAN DEFAULT false,
                password VARCHAR(255),
                last_login TIMESTAMP,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // Sessions table
        await pool.query(`
            CREATE TABLE IF NOT EXISTS sessions (
                session_id VARCHAR(255) PRIMARY KEY,
                user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
                device_id VARCHAR(255),
                login_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                expiry_time TIMESTAMP NOT NULL
            )
        `);

        // Verification codes table
        await pool.query(`
            CREATE TABLE IF NOT EXISTS verification_codes (
                id SERIAL PRIMARY KEY,
                email VARCHAR(255) NOT NULL,
                code VARCHAR(10) NOT NULL,
                fullname VARCHAR(255),
                profile_picture TEXT,
                expires_at TIMESTAMP NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        // Ratings table
        await pool.query(`
            CREATE TABLE IF NOT EXISTS ratings (
                id SERIAL PRIMARY KEY,
                company_name VARCHAR(255) NOT NULL,
                industry VARCHAR(255) NOT NULL,
                rating_code VARCHAR(50) NOT NULL,
                rating_score INTEGER NOT NULL,
                description TEXT
            )
        `);

        // Corporate Ratings table (Full CSV schema)
        await pool.query(`
            CREATE TABLE IF NOT EXISTS corporate_ratings (
                id SERIAL PRIMARY KEY,
                rating VARCHAR(50),
                name VARCHAR(255),
                symbol VARCHAR(50),
                rating_agency VARCHAR(255),
                date VARCHAR(50),
                sector VARCHAR(255),
                currentRatio NUMERIC,
                quickRatio NUMERIC,
                cashRatio NUMERIC,
                daysOfSalesOutstanding NUMERIC,
                netProfitMargin NUMERIC,
                pretaxProfitMargin NUMERIC,
                grossProfitMargin NUMERIC,
                operatingProfitMargin NUMERIC,
                returnOnAssets NUMERIC,
                returnOnCapitalEmployed NUMERIC,
                returnOnEquity NUMERIC,
                assetTurnover NUMERIC,
                fixedAssetTurnover NUMERIC,
                debtEquityRatio NUMERIC,
                debtRatio NUMERIC,
                effectiveTaxRate NUMERIC,
                freeCashFlowOperatingCashFlowRatio NUMERIC,
                freeCashFlowPerShare NUMERIC,
                cashPerShare NUMERIC,
                companyEquityMultiplier NUMERIC,
                ebitPerRevenue NUMERIC,
                enterpriseValueMultiple NUMERIC,
                operatingCashFlowPerShare NUMERIC,
                operatingCashFlowSalesRatio NUMERIC,
                payablesTurnover NUMERIC
            )
        `);

        // ESG Ratings table (Full CSV schema)
        await pool.query(`
            CREATE TABLE IF NOT EXISTS esg_ratings (
                id SERIAL PRIMARY KEY,
                ticker VARCHAR(50),
                name VARCHAR(255),
                currency VARCHAR(50),
                exchange VARCHAR(255),
                industry VARCHAR(255),
                logo TEXT,
                weburl TEXT,
                environment_grade VARCHAR(50),
                environment_level VARCHAR(50),
                social_grade VARCHAR(50),
                social_level VARCHAR(50),
                governance_grade VARCHAR(50),
                governance_level VARCHAR(50),
                environment_score INTEGER,
                social_score INTEGER,
                governance_score INTEGER,
                total_score INTEGER,
                last_processing_date VARCHAR(50),
                total_grade VARCHAR(50),
                total_level VARCHAR(50),
                cik VARCHAR(100)
            )
        `);

        // Seed sample data if ratings table is empty
        const ratingsCount = await pool.query('SELECT COUNT(*) FROM ratings');
        if (parseInt(ratingsCount.rows[0].count) === 0) {
            const query = `INSERT INTO ratings (company_name, industry, rating_code, rating_score, description) VALUES ($1, $2, $3, $4, $5)`;
            await pool.query(query, ["Apple Inc.", "Technology", "AA+", 10, "Investment-grade with minimal default risk"]);
            await pool.query(query, ["Microsoft Corporation", "Technology", "AA+", 10, "Strong credit quality with stable outlook"]);
            await pool.query(query, ["Berkshire Hathaway", "Finance", "AAA", 10, "Highest credit quality - exceptional financial strength"]);
            await pool.query(query, ["Johnson & Johnson", "Healthcare", "AA+", 10, "Stable revenue and strong market position"]);
            await pool.query(query, ["Procter & Gamble", "Consumer Goods", "A+", 9, "Strong fundamentals with reliable cash flows"]);
            await pool.query(query, ["Coca-Cola Company", "Beverages", "A+", 9, "Global brand with strong dividend history"]);
            console.log('Sample rating data seeded successfully.');
        }

        // Seed a test user
        const usersCount = await pool.query('SELECT COUNT(*) FROM users');
        if (parseInt(usersCount.rows[0].count) === 0) {
            const hashedPassword = await bcrypt.hash('password123', 10);
            await pool.query(
                "INSERT INTO users (fullname, age, username, country, email, password) VALUES ($1, $2, $3, $4, $5, $6)",
                ["Test User", 30, "testuser1", "USA", "test@example.com", hashedPassword]
            );
            console.log('Test user created (test@example.com / password123)');
        }
    } catch (err) {
        console.error("Error initializing DB schema:", err);
    }
}

initializeDB();

module.exports = pool;
