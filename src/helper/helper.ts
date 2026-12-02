// import moment from "moment";
import moment from 'moment-timezone';
import { AlturaMareasResponse, PronosticoMareologico, SeriePunto } from "../api/api";
import { Forecast, ForecastType, Tide, TideType } from "../dao/dao";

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

    public static forecast(data: PronosticoMareologico): Forecast[] {
        let puerto: PronosticoMareologico['zonas'][number]['puertos'][number] | undefined;
        for (const zona of Array.isArray(data?.zonas) ? data.zonas : []) {
            const found = (Array.isArray(zona?.puertos) ? zona.puertos : [])
                .find(p => p?.puerto?.trim().toLowerCase() === 'san fernando');
            if (found) {
                puerto = found;
                break;
            }
        }
        if (!puerto || !Array.isArray(puerto.valores)) return [];

        const out: Forecast[] = [];
        for (const valor of puerto.valores) {
            if (!valor || valor.fecha === '---' || valor.hora === '---' || valor.altura === '---') continue;
            const date = moment.tz(`${valor.fecha} ${valor.hora}`, 'DD/MM/YYYY HH:mm', true, ARGENTINA);
            const value = parseFloat(valor.altura);
            if (!date.isValid() || !Number.isFinite(value)) continue;
            out.push({
                date: date.toDate(),
                mode: valor.extremo === 'BAJAMAR' ? ForecastType.LOW : ForecastType.HIGH,
                value,
            });
        }
        return out;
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

}
