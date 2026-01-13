const mongoose = require('mongoose');

const connectDB = async () => {
    const uri = process.env.MONGO_URI;
    const dbName = process.env.DB_NAME;

    if (!uri || !dbName) {
        console.error('Error: MONGO_URI or DB_NAME is missing in .env');
        process.exit(1);
    }

    const options = {
        dbName: dbName,
        autoIndex: true, // Build indexes (disable in production for performance)
        maxPoolSize: 10, // Maintain up to 10 socket connections
        serverSelectionTimeoutMS: 5000, // Keep trying to send operations for 5 seconds
        socketTimeoutMS: 45000, // Close sockets after 45 seconds of inactivity
    };

    mongoose.connection.on('connected', () => {
        console.log('Mongoose connected to DB');
    });

    mongoose.connection.on('error', (err) => {
        console.error(`Mongoose connection error: ${err.message}`);
    });

    mongoose.connection.on('disconnected', () => {
        console.log('Mongoose disconnected. Attempting to reconnect...');
    });

    try {
        const conn = await mongoose.connect(uri, options);
        console.log(`Connected successfully to host: ${conn.connection.host}`);
    } catch (error) {
        console.error(`Initial Connection Failed: ${error.message}`);
        process.exit(1);
    }
};

const gracefulShutdown = async (msg, callback) => {
    await mongoose.connection.close();
    console.log(`Mongoose disconnected through: ${msg}`);
    callback();
};

process.once('SIGUSR2', () => {
    gracefulShutdown('nodemon restart', () => {
        process.kill(process.pid, 'SIGUSR2');
    });
});

process.on('SIGINT', () => {
    gracefulShutdown('app termination', () => {
        process.exit(0);
    });
});

module.exports = connectDB;