const { Sequelize } = require('sequelize');

const sequelize = new Sequelize('baitap', 'postgres', '654123', {
  host: 'localhost',
  dialect: 'postgres',
  logging: false, // Set to console.log to see SQL queries
});

const connectDB = async () => {
  try {
    await sequelize.authenticate();
    console.log('Connection to PostgreSQL has been established successfully.');
    
    // Sync models (creates tables if they don't exist)
    await sequelize.sync({ alter: true }); 
    console.log('All models were synchronized successfully.');

    // Seed roles if empty
    const Role = require('../schemas/roles');
    const count = await Role.count();
    if (count === 0) {
      await Role.bulkCreate([
        { name: 'USER', description: 'Standard User' },
        { name: 'ADMIN', description: 'Administrator' },
        { name: 'MODERATOR', description: 'Moderator' }
      ]);
      console.log('Default roles (USER, ADMIN, MODERATOR) have been created.');
    }
  } catch (error) {
    console.error('Unable to connect to the database:', error);
  }
};

module.exports = { sequelize, connectDB };
