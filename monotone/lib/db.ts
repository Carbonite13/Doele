/**
 * lib/db.ts
 *
 * Sequelize instance and model definitions.
 * Database path is sourced from the central config module.
 */

import { Sequelize, DataTypes, Model } from 'sequelize';
import path from 'path';
import sqlite3 from 'sqlite3';
import { DB_STORAGE } from '@/lib/config';

// ---------------------------------------------------------------------------
// Sequelize singleton
// ---------------------------------------------------------------------------

const dbPath = path.isAbsolute(DB_STORAGE)
    ? DB_STORAGE
    : path.join(process.cwd(), DB_STORAGE);

export const sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: dbPath,
    dialectModule: sqlite3,
    logging: false,
});

// User Model
export class User extends Model {
    declare id: number;
    declare email: string;
    declare passwordHash: string;
    declare name: string;
    declare readonly createdAt: Date;
    declare readonly updatedAt: Date;
}

User.init(
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
        },
        email: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true,
            validate: {
                isEmail: true,
            },
        },
        passwordHash: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        name: {
            type: DataTypes.STRING,
            allowNull: true,
        },
    },
    {
        sequelize,
        tableName: 'users',
    }
);

// ---------------------------------------------------------------------------
// Init helper (idempotent)
// ---------------------------------------------------------------------------

let isSynced = false;
export async function initDb() {
    if (!isSynced) {
        await sequelize.sync();
        isSynced = true;
    }
}
