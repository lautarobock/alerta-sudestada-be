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
        // nginx rejects clients that do not look like the public hidro.gov.ar page.
        return Axios.get<AlturaMareasResponse>(this.shnAlturasUrl, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
                Referer: 'https://www.hidro.gov.ar/',
                Accept: 'application/json',
            },
        }).then(res => res.data);
    }

    forecast() {
        return Axios.get(`${this.hidroBaseUrl}/oceanografia/pronostico.asp`).then(res => res.data as string);
    }
}
