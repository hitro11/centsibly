import { Db, MongoClient, ServerApiVersion } from 'mongodb';
import { logger } from './logger.js';
import { DATABASE_NAME } from './constants.js';

let client: MongoClient | undefined;

async function initDBclient(): Promise<void> {
    client = new MongoClient(process.env['DB_CONNECTION_STRING'] ?? '', {
        serverApi: {
            version: ServerApiVersion.v1,
            strict: true,
            deprecationErrors: true,
        },
    });
}

export async function connectToDBclient(): Promise<void> {
    try {
        if (!client) {
            await initDBclient();
        }

        await client!.connect();
    } catch (error) {
        // A failed connect leaves the client's topology closed, so drop it
        // and let the next call build a fresh client instead of reusing it.
        const failed = client;
        client = undefined;
        await failed?.close().catch(() => undefined);
        logger.error('Failed to connect to database: ' + error);
        throw error;
    }
}

export async function database(): Promise<Db> {
    try {
        if (!client) {
            await connectToDBclient();
        }
        return client!.db(DATABASE_NAME);
    } catch (error) {
        const errMsg = 'Error connecting to database: ' + error;
        throw new Error(errMsg);
    }
}

export async function pingDB(): Promise<boolean> {
    try {
        const db = await database();
        const resp = await db.command({ ping: 1 });
        return resp['ok'] === 1 ? true : false;
    } catch (error) {
        throw error;
    }
}
