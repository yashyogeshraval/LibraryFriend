export const getSyncStatus = (report) => {
  if (report.syncState === "syncing" || report.syncState === "failed") {
    return report.syncState;
  }
  if (!report.syncedAt) return "local";
  if (report.updatedAt > report.syncedAt) return "pending";
  return "synced";
};