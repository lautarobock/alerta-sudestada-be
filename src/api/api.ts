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

export interface PronosticoValor {
    extremo: string;
    fecha: string;
    hora: string;
    altura: string;
}

export interface PronosticoPuerto {
    puerto: string;
    valores: PronosticoValor[];
}

export interface PronosticoZona {
    zona: string;
    puertos: PronosticoPuerto[];
}

export interface PronosticoMareologico {
    tipo?: string;
    fecha?: string;
    desde?: string;
    hasta?: string;
    fechaPerspectiva?: string;
    zonas: PronosticoZona[];
}

export class API {

    private shnAlturasUrl = 'https://api.shn.gob.ar/altura-mareas/estaciones/SFER/alturas';
    private shnPronosticoUrl = 'https://api.shn.gob.ar/pronostico-mareologico/ultimo';
    /** nginx rejects clients that do not look like the public hidro.gov.ar page. */
    private shnHeaders = {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
        Referer: 'https://www.hidro.gov.ar/',
        Accept: 'application/json',
    };

    constructor() {}

    current() {
        return Axios.get<AlturaMareasResponse>(this.shnAlturasUrl, {
            headers: this.shnHeaders,
        }).then(res => res.data);
    }

    forecast() {
        return Axios.get<PronosticoMareologico>(this.shnPronosticoUrl, {
            headers: this.shnHeaders,
        }).then(res => res.data);
    }
}
