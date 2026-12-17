import {
  Account,
  Client,
  Databases,
  ExecutionMethod,
  Functions,
  ID,
  Permission,
  Query,
  Role,
  Storage
} from "appwrite";

export const APPWRITE_CONFIG = {
  endpoint: import.meta.env.VITE_APPWRITE_ENDPOINT || "https://cloud.appwrite.io/v1",
  projectId: import.meta.env.VITE_APPWRITE_PROJECT_ID || "",
  databaseId: import.meta.env.VITE_APPWRITE_DATABASE_ID || "toonify_db",
  creationsCollectionId: import.meta.env.VITE_APPWRITE_CREATIONS_COLLECTION_ID || "creations",
  transactionsCollectionId: import.meta.env.VITE_APPWRITE_TRANSACTIONS_COLLECTION_ID || "transactions",
  bucketId: import.meta.env.VITE_APPWRITE_BUCKET_ID || "toonify_images",
  functionId: import.meta.env.VITE_APPWRITE_FUNCTION_ID || "toonify-api"
};

export const isAppwriteConfigured = () =>
  Boolean(APPWRITE_CONFIG.projectId && APPWRITE_CONFIG.projectId !== "your_project_id");

const client = new Client().setEndpoint(APPWRITE_CONFIG.endpoint);
if (APPWRITE_CONFIG.projectId) {
  client.setProject(APPWRITE_CONFIG.projectId);
}

export const account = new Account(client);
export const databases = new Databases(client);
export const storage = new Storage(client);
export const functions = new Functions(client);

export { ID, Permission, Query, Role };

export function getFilePreviewUrl(fileId) {
  if (!fileId) return "";
  return storage.getFileView(APPWRITE_CONFIG.bucketId, fileId).toString();
}

export function getFileDownloadUrl(fileId) {
  if (!fileId) return "";
  return storage.getFileDownload(APPWRITE_CONFIG.bucketId, fileId).toString();
}

export async function executeFunction(action, payload = {}) {
  if (!isAppwriteConfigured()) {
    throw new Error("Appwrite Project ID is not configured in frontend/.env.");
  }

  const execution = await functions.createExecution(
    APPWRITE_CONFIG.functionId,
    JSON.stringify({ action, ...payload }),
    false,
    "/",
    ExecutionMethod.POST,
    { "Content-Type": "application/json" }
  );

  let parsed = {};
  if (execution.responseBody) {
    try {
      parsed = JSON.parse(execution.responseBody);
    } catch {
      parsed = { error: execution.responseBody };
    }
  }

  if (execution.status === "failed" || execution.responseStatusCode >= 400) {
    throw new Error(parsed.error || execution.errors || "Function execution failed.");
  }

  return parsed;
}
