import { sequelize, DataTypes } from "./Db";

const Orders = sequelize.define('Orders', {
    id: {
        type: DataTypes.UUID,
        primaryKey: true,
        defaultValue: DataTypes.UUIDV4,
        allowNull: false
    },
    userId: {
        type: DataTypes.UUID,
        allowNull: false
    },
    products: {
        type: DataTypes.JSON,
        allowNull: false,
        get() {
            const data = this.getDataValue('products');
            return data ? JSON.parse(data) : [];
        }
    },
    shippingAddress: {
        type: DataTypes.STRING,
        allowNull: false,
        maxLength: 255,
    },
    totalAmount: {
        type: DataTypes.FLOAT,
        allowNull: false,
    },

    // auto update fields
    createdAt: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
        allowNull: false
    },
});

export default Orders;