import { sequelize, DataTypes } from "./Db.js";

const Users = sequelize.define('Users', {
    id: {
        type: DataTypes.UUID,
        primaryKey: true,
        defaultValue: DataTypes.UUIDV4,
        allowNull: false
    },
    email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
    },

    // hashed password
    password: {
        type: DataTypes.STRING,
        allowNull: false
    },

    // auto update fields
    createdAt: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
        allowNull: false
    }
});

export default Users;
