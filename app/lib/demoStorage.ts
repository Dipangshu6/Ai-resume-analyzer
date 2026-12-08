export interface DemoResume {
  resume: Blob;
  preview: Blob;
  fileName: string;
  companyName: string;
  jobTitle: string;
  jobDescription: string;
  feedback: string;
}

const DB_NAME = "resumind-demo";
const STORE_NAME = "resumes";

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE_NAME);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function saveDemoResume(id: string, data: DemoResume): Promise<void> {
  const db = await openDatabase();
  await new Promise<void>((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, "readwrite");
    transaction.objectStore(STORE_NAME).put(data, id);
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
  });
  db.close();
}

export async function getDemoResume(id: string): Promise<DemoResume | undefined> {
  const db = await openDatabase();
  const data = await new Promise<DemoResume | undefined>((resolve, reject) => {
    const request = db.transaction(STORE_NAME).objectStore(STORE_NAME).get(id);
    request.onsuccess = () => resolve(request.result as DemoResume | undefined);
    request.onerror = () => reject(request.error);
  });
  db.close();
  return data;
}
