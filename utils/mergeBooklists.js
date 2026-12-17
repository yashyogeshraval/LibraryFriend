export const mergeBooklists = (localBooklists, remoteBooklists) => {
  const mergedBooklists = [];
  const remoteById = new Map(remoteBooklists.map((r) => [r.id, r]));
  const localById = new Map(localBooklists.map((r) => [r.id, r]));

  for (const localBooklist of localBooklists) {
    const remoteBooklist = remoteById.get(localBooklist.id);
    if (!remoteBooklist) {
      if (!localBooklist.syncedAt) {
        mergedBooklists.push(localBooklist);
      }
    } else {
      if (localBooklist.updatedAt > remoteBooklist.updatedAt) {
        mergedBooklists.push(localBooklist);
      } else if (localBooklist.updatedAt < remoteBooklist.updatedAt) {
        mergedBooklists.push(remoteBooklist);
      } else {
        mergedBooklists.push(localBooklist);
      }
    }
  }
  for (const remoteBooklist of remoteBooklists) {
    const localBooklist = localById.get(remoteBooklist.id);
    if (!localBooklist) {
      mergedBooklists.push(remoteBooklist);
    }
  }
  return mergedBooklists;
};
