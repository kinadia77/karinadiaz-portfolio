export function logContactEvent(event, details = {}) {
    const safeDetails = {
        event,
        status: details.status,
        reason: details.reason,
    };
    console.info(JSON.stringify(safeDetails));
}
