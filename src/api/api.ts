import Axios from 'axios';

export interface SeriePunto {
    intervalo: string;
    fechaHora: string | null;
    altura: number | null;
    prediccion: number | null;
}

export interface AlturaMareasResponse {
    fechaHora?: string;
    estacion?: {
        id: number;
        nombre: string;
        codigo: string;
    };
    serie: SeriePunto[];
    tendencia?: unknown;
    emision?: unknown;
    emisionesSincronizadas?: boolean;
}

export class API {

    private hidroBaseUrl = 'https://www.hidro.gov.ar';
    private shnAlturasUrl = 'https://api.shn.gob.ar/altura-mareas/estaciones/SFER/alturas';

    constructor() {}

    current() {
        return Axios.get<AlturaMareasResponse>(this.shnAlturasUrl).then(res => res.data);
    }

    forecast() {
        return Axios.get(`${this.hidroBaseUrl}/oceanografia/pronostico.asp`).then(res => res.data as string);
    }
}
