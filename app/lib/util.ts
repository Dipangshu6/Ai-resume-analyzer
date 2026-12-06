/** Formats a byte count using binary units (1 KB = 1024 bytes). */
export const formatSize = (bytes: number): string => {
    if (!Number.isFinite(bytes) || bytes < 0) {
        throw new RangeError("bytes must be a finite, non-negative number");
    }

    const units = ["B", "KB", "MB", "GB", "TB"];
    let size = bytes;
    let unitIndex = 0;

    while (size >= 1024 && unitIndex < units.length - 1) {
        size /= 1024;
        unitIndex++;
    }

    return `${Number(size.toFixed(2))} ${units[unitIndex]}`;
};

/** Generates a UUID for unique users. */
export const generateUUID = () => crypto.randomUUID();
