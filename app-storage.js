(function () {
  const STORAGE_KEY = "archive_settings";
  const RECORDS_FILE_PATH = "archive/records.json";
  const PLUGINS = window.Capacitor && window.Capacitor.Plugins ? window.Capacitor.Plugins : {};
  const Filesystem = PLUGINS.Filesystem;
  const Share = PLUGINS.Share;
  const Directory = PLUGINS.Filesystem && PLUGINS.Filesystem.Directory
    ? PLUGINS.Filesystem.Directory
    : { Documents: "DOCUMENTS", Data: "DATA" };
  const Encoding = PLUGINS.Filesystem && PLUGINS.Filesystem.Encoding
    ? PLUGINS.Filesystem.Encoding
    : { UTF8: "utf8" };

  function isNative() {
    return !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
  }

  function getTimestampString() {
    const now = new Date();
    return [
      now.getFullYear(),
      String(now.getMonth() + 1).padStart(2, "0"),
      String(now.getDate()).padStart(2, "0")
    ].join("") + "-" +
      String(now.getHours()).padStart(2, "0") +
      String(now.getMinutes()).padStart(2, "0") +
      String(now.getSeconds()).padStart(2, "0");
  }

  async function ensureFolder() {
    if (!Filesystem) return;
    try {
      await Filesystem.mkdir({
        path: "archive",
        directory: Directory.Documents,
        recursive: true
      });
    } catch (error) {
      // Folder may already exist.
    }
  }

  async function readRecordsFile() {
    if (!Filesystem) return [];
    try {
      const result = await Filesystem.readFile({
        path: RECORDS_FILE_PATH,
        directory: Directory.Documents,
        encoding: Encoding.UTF8
      });
      return JSON.parse(result.data || "[]");
    } catch (error) {
      return [];
    }
  }

  async function writeRecordsFile(records) {
    if (!Filesystem) return;
    await ensureFolder();
    const payload = JSON.stringify(records, null, 2);
    await Filesystem.writeFile({
      path: RECORDS_FILE_PATH,
      directory: Directory.Documents,
      encoding: Encoding.UTF8,
      data: payload
    });
  }

  async function saveRecord(record) {
    if (!isNative() || !Filesystem) {
      const key = "archive_session_" + record.sessionId;
      localStorage.setItem(key, JSON.stringify(record));
      return;
    }

    const records = await readRecordsFile();
    records.unshift(record);
    await writeRecordsFile(records);
  }

  async function loadRecords() {
    if (!isNative() || !Filesystem) {
      const records = [];
      for (let i = 0; i < localStorage.length; i += 1) {
        const key = localStorage.key(i);
        if (!key || !key.startsWith("archive_session_")) continue;
        try {
          const record = JSON.parse(localStorage.getItem(key));
          if (record) records.push(record);
        } catch (error) {
          // Ignore malformed records.
        }
      }
      return records.sort((a, b) => String(b.timestamp || "").localeCompare(String(a.timestamp || "")));
    }

    const records = await readRecordsFile();
    return records.sort((a, b) => String(b.timestamp || "").localeCompare(String(a.timestamp || "")));
  }

  async function exportRecords(records) {
    const timestamp = getTimestampString();
    const filename = "session-records-" + timestamp + ".json";
    const payload = JSON.stringify({ records }, null, 2);

    if (!isNative() || !Filesystem) {
      const blob = new Blob([payload], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      link.click();
      URL.revokeObjectURL(url);
      return;
    }

    await ensureFolder();
    const exportPath = "archive/" + filename;
    await Filesystem.writeFile({
      path: exportPath,
      directory: Directory.Documents,
      encoding: Encoding.UTF8,
      data: payload
    });

    if (Share) {
      const uriResult = await Filesystem.getUri({
        path: exportPath,
        directory: Directory.Documents
      });
      await Share.share({
        title: "Session Records",
        text: "Archive session records",
        url: uriResult.uri
      });
    }
  }

  async function importRecordsFromJson(rawJson) {
    let incoming = [];
    try {
      const parsed = JSON.parse(rawJson);
      if (Array.isArray(parsed)) incoming = parsed;
      if (parsed && Array.isArray(parsed.records)) incoming = parsed.records;
    } catch (error) {
      return { added: 0 };
    }

    if (!incoming.length) return { added: 0 };

    const existing = await loadRecords();
    const known = new Set(existing.map((r) => r.sessionId));
    const merged = [...existing];

    incoming.forEach((record) => {
      if (record && record.sessionId && !known.has(record.sessionId)) {
        merged.push(record);
        known.add(record.sessionId);
      }
    });

    if (isNative() && Filesystem) {
      await writeRecordsFile(merged);
    } else {
      merged.forEach((record) => {
        const key = "archive_session_" + record.sessionId;
        localStorage.setItem(key, JSON.stringify(record));
      });
    }

    return { added: merged.length - existing.length };
  }

  async function clearRecords() {
    if (!isNative() || !Filesystem) {
      const keys = [];
      for (let i = 0; i < localStorage.length; i += 1) {
        const key = localStorage.key(i);
        if (key && key.startsWith("archive_session_")) {
          keys.push(key);
        }
      }
      keys.forEach((key) => localStorage.removeItem(key));
      return;
    }

    await writeRecordsFile([]);
  }

  function getSettings() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (error) {
      return {};
    }
  }

  function setSettings(settings) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings || {}));
  }

  window.AppStorage = {
    isNative,
    getTimestampString,
    saveRecord,
    loadRecords,
    exportRecords,
    importRecordsFromJson,
    clearRecords,
    getSettings,
    setSettings
  };
})();
