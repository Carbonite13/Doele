// central db engine configuration

import { Sequelize, DataTypes } from 'sequelize';

require('dotenv').config({ path: ".env" });

// create engien instance
const sequelize = new Sequelize(
    {
        dialect: MysqlDialect,
        host: process.env.DB_HOST,
        username: process.env.DB_USERNAME,
        password: process.env.DB_PWD,
        database: process.env.DB_DATABASE,
        port: process.env.DB_PORT || 3306,
    }
);

// central instance factory
export { sequelize, DataTypes };
