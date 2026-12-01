// import moment from "moment";
import moment from 'moment-timezone';
import { AlturaMareasResponse, SeriePunto } from "../api/api";
import { Forecast, ForecastType, Tide, TideType } from "../dao/dao";
import { JSDOM } from 'jsdom';

const ARGENTINA = 'America/Argentina/Buenos_Aires';
const SERIE_DATE_FORMAT = 'YYYY-MM-DDTHH:mm:ss';

export class Helper {

    public static astronomicals(data: AlturaMareasResponse): Tide[] {
        const out: Tide[] = [];
        for (const point of this.serie(data)) {
            if (typeof point.prediccion !== 'number') continue;
            const at = this.parseArgentina(point.intervalo);
            if (!at) continue;
            out.push({
                moment: at,
                type: TideType.ASTRONOMICAL,
                value: point.prediccion,
            });
        }
        return out;
    }

    public static readings(data: AlturaMareasResponse): Tide[] {
        const out: Tide[] = [];
        for (const point of this.serie(data)) {
            if (typeof point.altura !== 'number') continue;
            const at = this.parseArgentina(point.fechaHora);
            if (!at) continue;
            out.push({
                moment: at,
                type: TideType.READING,
                value: point.altura,
            });
        }
        return out;
    }

    public static forecast(data: string): Forecast[] {
        const tableData = this.parseHtmlTable(data);
        const names = tableData.map(row => row[0].trim());
        const idx = names.indexOf('SAN FERNANDO');
        let toIdx = names.slice(idx + 1).findIndex(n => n !== '');
        toIdx = toIdx === -1 ? names.length - 1 : idx + toIdx;
        return tableData.slice(idx, toIdx + 1).filter(row => row[2] !== '---').map(row => ({
            date: moment.tz(`${row[4]} ${row[2]}`, 'DD/MM/YYYY HH:mm', 'America/Argentina/Buenos_Aires').toDate(),
            mode: row[1] === 'BAJAMAR' ? ForecastType.LOW : ForecastType.HIGH,
            value: parseFloat(row[3])
        }));
    }

    private static serie(data: AlturaMareasResponse): SeriePunto[] {
        return Array.isArray(data?.serie) ? data.serie : [];
    }

    /** Local Argentina wall time. Fractional seconds are ignored. */
    private static parseArgentina(raw: string | null | undefined): Date | null {
        if (!raw) return null;
        const normalized = raw.replace(/\.\d+/, '');
        const parsed = moment.tz(normalized, SERIE_DATE_FORMAT, true, ARGENTINA);
        return parsed.isValid() ? parsed.toDate() : null;
    }

    private static parseHtmlTable(html: string): string[][] {
        const tableData: string[][] = [];
    
        // Parse the HTML content
        const document = new JSDOM(html).window.document;
    
        // Find the table element
        const table = document.querySelector('table');
    
        if (table !== null) {
            // Get all rows in the table
            const rows = Array.from(table.querySelectorAll('tr'));
    
            // Iterate through each row
            rows.forEach((row: Element) => {
                const rowData: string[] = [];
    
                // Get all cells in the row
                const cells = Array.from(row.children);
    
                // Iterate through each cell
                cells.forEach((cell: Element) => {
                    // Get the text content of the cell and add it to the rowData list
                    rowData.push(cell.textContent!.trim());
                });
    
                // Add the rowData list to the tableData list
                tableData.push(rowData);
            });
        }
    
        return tableData;
    }
}