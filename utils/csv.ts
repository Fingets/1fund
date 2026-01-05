/**
 * Global CSV export utilities
 * These are shared across the entire application
 */

/**
 * Exports data to CSV file and triggers download
 * @param data - Array of data objects
 * @param headers - Array of header labels
 * @param getRowData - Function to extract row data from each item
 * @param filename - Base filename for the CSV file (date will be appended)
 */
export function exportToCSV<T>(
  data: T[],
  headers: string[],
  getRowData: (item: T) => string[],
  filename: string = "export",
): void {
  const rows = data.map((item) => getRowData(item));

  const csvContent = [
    headers.join(","),
    ...rows.map((row) => row.map((cell) => `"${cell}"`).join(",")),
  ].join("\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const link = document.createElement("a");
  const url = URL.createObjectURL(blob);
  link.setAttribute("href", url);
  link.setAttribute(
    "download",
    `${filename}-${new Date().toISOString().split("T")[0]}.csv`,
  );
  link.style.visibility = "hidden";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
