/* =========================================================
   অর্থলিপি v2.7 — IndexedDB Offline Database Layer
   (Includes Tuition Pro v2.7 & Mess Manager Stores)
   ========================================================= */
window.App = window.App || {};

(function () {
  const DB_NAME = 'HisabProDB_v1';
  const DB_VERSION = 4;

  const STORES = [
    'accounts',
    'wallets',
    'transactions',
    'recurring',
    'debts',
    'budgets',
    'savings',
    'notes',
    'tasks',
    'bazarList',
    'categories',
    'quickTemplates',
    'settings',
    /* টিউশন প্রো স্টোর */
    'tuitionStudents',
    'tuitionClasses',
    'tuitionPayments',
    'tuitionExtras',
    /* মেস ম্যানেজার স্টোর */
    'messMembers',
    'messMeals',
    'messDeposits',
    'messBazar',
    'messFixedBills'
  ];

  let dbInstance = null;

  function openDB() {
    if (dbInstance) return Promise.resolve(dbInstance);
    return new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VERSION);

      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        STORES.forEach((storeName) => {
          if (!db.objectStoreNames.contains(storeName)) {
            const keyPath = storeName === 'settings' ? 'key' : 'id';
            const store = db.createObjectStore(storeName, { keyPath });
            if (['wallets', 'transactions', 'recurring', 'debts', 'budgets', 'savings'].includes(storeName)) {
              store.createIndex('accountId', 'accountId', { unique: false });
            }
            if (storeName === 'transactions') {
              store.createIndex('date', 'date', { unique: false });
            }
          }
        });
      };

      req.onsuccess = (e) => {
        dbInstance = e.target.result;
        dbInstance.onversionchange = () => { dbInstance.close(); dbInstance = null; };
        dbInstance.onclose = () => { dbInstance = null; };
        resolve(dbInstance);
      };

      req.onerror = () => reject(req.error || new Error('IndexedDB ওপেন করা যায়নি'));
    });
  }

  function runTx(storeName, mode, callback) {
    return openDB().then((db) => {
      return new Promise((resolve, reject) => {
        const tx = db.transaction(storeName, mode);
        const store = tx.objectStore(storeName);
        let result;
        try {
          result = callback(store);
        } catch (err) {
          reject(err);
          return;
        }
        tx.oncomplete = () => resolve(result && 'result' in result ? result.result : result);
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error || new Error('IndexedDB transaction aborted'));
      });
    });
  }

  App.DB = {
    STORES,
    init: openDB,

    getAll(storeName) {
      return runTx(storeName, 'readonly', (store) => store.getAll());
    },

    get(storeName, key) {
      return runTx(storeName, 'readonly', (store) => store.get(key));
    },

    put(storeName, item) {
      return runTx(storeName, 'readwrite', (store) => store.put(item));
    },

    delete(storeName, key) {
      return runTx(storeName, 'readwrite', (store) => store.delete(key));
    },

    clearStore(storeName) {
      return runTx(storeName, 'readwrite', (store) => store.clear());
    },

    async exportAllData() {
      const payload = {
        app: 'HisabPro',
        version: DB_VERSION,
        exportedAt: new Date().toISOString(),
        data: {}
      };
      for (const storeName of STORES) {
        payload.data[storeName] = await this.getAll(storeName);
      }
      return payload;
    },

    async importAllData(payload) {
      if (!payload || payload.app !== 'HisabPro' || !payload.data) {
        throw new Error('সঠিক ব্যাকআপ ফাইল নয়');
      }
      const db = await openDB();
      return new Promise((resolve, reject) => {
        const tx = db.transaction(STORES, 'readwrite');
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error || new Error('রিস্টোর বাতিল হয়েছে'));
        try {
          STORES.forEach((storeName) => {
            const store = tx.objectStore(storeName);
            store.clear();
            const items = Array.isArray(payload.data[storeName]) ? payload.data[storeName] : [];
            items.forEach((item) => store.put(item));
          });
        } catch (err) {
          // One bad record must roll back everything, including the clear() calls
          try { tx.abort(); } catch (_) {}
          reject(err);
        }
      });
    }
  };
})();