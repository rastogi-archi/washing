import mongoose from "mongoose";

const cache =
    globalThis.__laundryMongo ||
    (globalThis.__laundryMongo = {
        promise: null,
    });

export default async function dbConnect() {
    const uri = process.env.MONGODB_URI?.trim();

    if (!uri) {
        throw new Error(
            "MONGODB_URI is missing from .env.local"
        );
    }

    if (mongoose.connection.readyState === 1) {
        return mongoose;
    }

    if (!cache.promise) {
        cache.promise = mongoose
            .connect(uri, {
                serverSelectionTimeoutMS: 10000,
            })
            .finally(() => {
                cache.promise = null;
            });
    }

    return cache.promise;
}