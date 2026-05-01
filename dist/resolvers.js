"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.resolvers = void 0;
const data_1 = require("./data");
const getOrderDetails = (order) => ({
    ...order,
    products: data_1.products.filter((p) => p.orderId === order.id),
    totalUSD: data_1.products
        .filter((p) => p.orderId === order.id)
        .reduce((sum, p) => sum + p.priceUSD, 0),
    totalUAH: data_1.products
        .filter((p) => p.orderId === order.id)
        .reduce((sum, p) => sum + p.priceUAH, 0),
    productsCount: data_1.products.filter((p) => p.orderId === order.id).length
});
exports.resolvers = {
    Query: {
        orders: () => {
            return data_1.orders.map((order) => getOrderDetails(order));
        },
        products: () => data_1.products,
        order: (_, { id }) => {
            const order = data_1.orders.find((o) => o.id === parseInt(id));
            if (!order)
                return null;
            return getOrderDetails(order);
        },
        product: (_, { id }) => {
            return data_1.products.find((p) => p.id === parseInt(id));
        },
        productsByType: (_, { type }) => {
            return data_1.products.filter((p) => p.type === type);
        }
    },
    Mutation: {
        deleteOrder: (_, { id }) => {
            const orderIndex = data_1.orders.findIndex((o) => o.id === parseInt(id));
            if (orderIndex === -1)
                return false;
            data_1.orders.splice(orderIndex, 1);
            // удаляем связанные продукты
            const productsToRemove = data_1.products.filter((p) => p.orderId === parseInt(id));
            productsToRemove.forEach((p) => {
                const productIndex = data_1.products.findIndex((prod) => prod.id === p.id);
                if (productIndex !== -1)
                    data_1.products.splice(productIndex, 1);
            });
            return true;
        },
        deleteProduct: (_, { id }) => {
            const productIndex = data_1.products.findIndex((p) => p.id === parseInt(id));
            if (productIndex === -1)
                return false;
            data_1.products.splice(productIndex, 1);
            return true;
        },
        updateProductStatus: (_, { id, status }) => {
            const product = data_1.products.find((p) => p.id === parseInt(id));
            if (!product)
                throw new Error('Product not found');
            product.status = status;
            return product;
        }
    }
};
