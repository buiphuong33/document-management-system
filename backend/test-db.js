const {
    Sequelize
} = require('sequelize');
require('dotenv').config();

const sequelize = new Sequelize(
    process.env.DB_NAME,
    process.env.DB_USER,
    process.env.DB_PASSWORD, {
        host: process.env.DB_HOST,
        port: process.env.DB_PORT || 5432,
        dialect: 'postgres',
        logging: console.log
    }
);

async function testConnection() {
    try {
        await sequelize.authenticate();
        console.log('✅ Kết nối PostgreSQL thành công!');

        const [result] = await sequelize.query('SELECT version()');
        console.log('📦 Version:', result[0].version);

        const [tables] = await sequelize.query(`
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public'
        `);
        console.log('📋 Các bảng trong database:');
        tables.forEach(row => console.log(`  - ${row.table_name}`));

        process.exit(0);
    } catch (error) {
        console.error('❌ Lỗi kết nối:', error.message);
        process.exit(1);
    }
}

testConnection();